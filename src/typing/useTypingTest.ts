import { useCallback, useEffect, useRef, useState } from "react";
import type { LayoutDef, SwitchProfile } from "../types";
import { codeToKeyId } from "../data/layouts";
import { soundEngine } from "../audio/SoundEngine";
import { soundForChar } from "./keysound";
import { makeTarget, extendTarget, type GenOptions } from "./words";
import { backend, type TestResult } from "../backend";

export type TestStatus = "idle" | "running" | "done";

interface Options {
  durationSec: number;
  switchProfile: SwitchProfile;
  layout: LayoutDef;
  colorwayId: string;
  punctuation: boolean;
  numbers: boolean;
  /** When false, the test ignores key events (e.g. another view is active). */
  enabled: boolean;
}

export interface LiveMetrics {
  wpm: number;
  rawWpm: number;
  accuracy: number;
}

function consistencyFor(times: number[]): number {
  if (times.length < 3) return 100;
  const intervals: number[] = [];
  for (let i = 1; i < times.length; i++) intervals.push(times[i] - times[i - 1]);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  if (mean <= 0) return 100;
  const variance =
    intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}

function metricsFor(target: string, typed: string, elapsedSec: number): LiveMetrics {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++;
  }
  const total = typed.length;
  const minutes = Math.max(elapsedSec, 1) / 60;
  return {
    wpm: Math.round(correct / 5 / minutes),
    rawWpm: Math.round(total / 5 / minutes),
    accuracy: total ? Math.round((correct / total) * 100) : 0,
  };
}

export function useTypingTest({
  durationSec,
  switchProfile,
  layout,
  colorwayId,
  punctuation,
  numbers,
  enabled,
}: Options) {
  const genOpts: GenOptions = { punctuation, numbers };
  const [target, setTarget] = useState<string>(() => makeTarget(220, genOpts));
  const [typed, setTyped] = useState<string>("");
  const [status, setStatus] = useState<TestStatus>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [activeIds, setActiveIds] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<TestResult | null>(null);
  const [errorPulse, setErrorPulse] = useState(0);

  const startRef = useRef<number | null>(null);
  const typedRef = useRef("");
  const targetRef = useRef(target);
  const statusRef = useRef<TestStatus>("idle");
  const keyTimesRef = useRef<number[]>([]);
  const wpmSamplesRef = useRef<number[]>([]);
  const lastSecRef = useRef(0);
  const optsRef = useRef(genOpts);
  const cfgRef = useRef({ durationSec, switchProfile, layout, colorwayId });
  cfgRef.current = { durationSec, switchProfile, layout, colorwayId };
  optsRef.current = genOpts;
  typedRef.current = typed;
  targetRef.current = target;
  statusRef.current = status;

  const reset = useCallback(() => {
    startRef.current = null;
    keyTimesRef.current = [];
    wpmSamplesRef.current = [];
    lastSecRef.current = 0;
    setTyped("");
    setElapsed(0);
    setResult(null);
    setStatus("idle");
    setActiveIds(new Set());
    setTarget(makeTarget(220, optsRef.current));
  }, []);

  const resetRef = useRef(reset);
  resetRef.current = reset;

  const finish = useCallback(() => {
    if (statusRef.current === "done") return;
    const { durationSec: dur, switchProfile: sw, layout: lay, colorwayId: cw } =
      cfgRef.current;
    const t = typedRef.current;
    const tgt = targetRef.current;
    let correct = 0;
    for (let i = 0; i < t.length; i++) if (t[i] === tgt[i]) correct++;
    const incorrect = t.length - correct;
    const m = metricsFor(tgt, t, dur);
    const saved = backend.saveResult({
      mode: "timed",
      durationSec: dur,
      wpm: m.wpm,
      rawWpm: m.rawWpm,
      accuracy: m.accuracy,
      consistency: consistencyFor(keyTimesRef.current),
      correctChars: correct,
      incorrectChars: incorrect,
      totalChars: t.length,
      switchId: sw.id,
      layoutId: lay.id,
      colorwayId: cw,
      wpmSeries: wpmSamplesRef.current.slice(),
    });
    setResult(saved);
    setStatus("done");
  }, []);

  // Timer: tick while running; sample WPM each second; finish on time-up.
  useEffect(() => {
    if (status !== "running") return;
    const id = window.setInterval(() => {
      if (startRef.current == null) return;
      const e = (Date.now() - startRef.current) / 1000;
      setElapsed(e);
      const sec = Math.floor(e);
      if (sec > lastSecRef.current) {
        lastSecRef.current = sec;
        wpmSamplesRef.current.push(
          metricsFor(targetRef.current, typedRef.current, e).wpm
        );
      }
      if (e >= cfgRef.current.durationSec) finish();
    }, 100);
    return () => window.clearInterval(id);
  }, [status, finish]);

  useEffect(() => {
    if (!enabled) return;

    const onDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" || (statusRef.current === "done" && e.key === "Enter")) {
        e.preventDefault();
        resetRef.current();
        return;
      }
      if (statusRef.current === "done") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const keyId = codeToKeyId(cfgRef.current.layout, e.code);
      if (keyId) {
        setActiveIds((prev) => {
          if (prev.has(keyId)) return prev;
          const next = new Set(prev);
          next.add(keyId);
          return next;
        });
      }

      if (e.key === "Backspace") {
        e.preventDefault();
        soundEngine.ensureStarted();
        soundEngine.playDown(cfgRef.current.switchProfile.sampleId, "BACKSPACE", 2);
        setTyped((t) => t.slice(0, -1));
        return;
      }

      const ch = e.key.length === 1 ? e.key : null;
      if (ch === null) return;
      e.preventDefault();

      if (statusRef.current === "idle") {
        startRef.current = Date.now();
        setStatus("running");
      }

      soundEngine.ensureStarted();
      const s = soundForChar(ch);
      soundEngine.playDown(cfgRef.current.switchProfile.sampleId, s.kind, s.row);
      keyTimesRef.current.push(performance.now());

      const i = typedRef.current.length;
      const tgt = targetRef.current;
      const expected = tgt[i];
      const isSkip = ch === " " && expected !== " ";

      // Mistyped (non-skip) character → soft error cue.
      if (!isSkip && ch !== expected && i < tgt.length) {
        soundEngine.playError();
        setErrorPulse((p) => p + 1);
      }

      setTyped((t) => {
        const j = t.length;
        if (j >= tgt.length) return t;
        let next: string;
        if (ch === " " && tgt[j] !== " ") {
          const nextSpace = tgt.indexOf(" ", j);
          if (nextSpace === -1) return t;
          next = t + " ".repeat(nextSpace - j) + " ";
        } else {
          next = t + ch;
        }
        if (next.length > tgt.length - 60) {
          setTarget((prev) => extendTarget(prev, 60, optsRef.current));
        }
        return next;
      });
    };

    const onUp = (e: KeyboardEvent) => {
      const keyId = codeToKeyId(cfgRef.current.layout, e.code);
      if (!keyId) return;
      setActiveIds((prev) => {
        if (!prev.has(keyId)) return prev;
        const next = new Set(prev);
        next.delete(keyId);
        return next;
      });
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [enabled]);

  // Reset when duration or content options change.
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationSec, punctuation, numbers]);

  const live = metricsFor(target, typed, status === "idle" ? 1 : elapsed || 0.1);
  const timeLeft = Math.max(0, Math.ceil(durationSec - elapsed));

  return {
    target,
    typed,
    status,
    live,
    timeLeft,
    activeIds,
    result,
    errorPulse,
    reset,
  };
}
