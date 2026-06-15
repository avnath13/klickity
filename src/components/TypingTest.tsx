import { useEffect, useState } from "react";
import type { KeyboardConfig, LayoutDef, SwitchProfile } from "../types";
import type { Colorway } from "../data/colorways";
import { soundEngine } from "../audio/SoundEngine";
import { useTypingTest } from "../typing/useTypingTest";
import { Keyboard } from "./Keyboard";
import { ScaleToFit } from "./ScaleToFit";
import { TypingPrompt } from "./TypingPrompt";
import { downloadResultCard } from "../share/resultCard";
import { toShared, buildResultUrl, resultSummary } from "../share/result";

const PRESETS = [15, 30, 60, 120];

interface Props {
  config: KeyboardConfig;
  switchProfile: SwitchProfile;
  layout: LayoutDef;
  colorway: Colorway;
  active: boolean;
}

export function TypingTest({ config, switchProfile, layout, colorway, active }: Props) {
  const [durationSec, setDurationSec] = useState(30);
  const [customOpen, setCustomOpen] = useState(false);
  const [punctuation, setPunctuation] = useState(false);
  const [numbers, setNumbers] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  const [shake, setShake] = useState(false);

  const {
    target, typed, status, live, timeLeft, activeIds, result, errorPulse, reset,
  } = useTypingTest({
    durationSec,
    switchProfile,
    layout,
    colorwayId: config.colorwayId,
    punctuation,
    numbers,
    enabled: active,
  });

  // Brief shake on each mistyped character.
  useEffect(() => {
    if (errorPulse === 0) return;
    setShake(true);
    const t = window.setTimeout(() => setShake(false), 170);
    return () => window.clearTimeout(t);
  }, [errorPulse]);

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setShareMsg(msg);
    } catch {
      setShareMsg("Couldn't copy — your browser blocked it.");
    }
    window.setTimeout(() => setShareMsg(""), 3000);
  };

  return (
    <section className="tt" onPointerDown={() => soundEngine.ensureStarted()}>
      <div className="tt-bar">
        <div className="tt-durations">
          {PRESETS.map((d) => (
            <button
              key={d}
              type="button"
              className={`chip${durationSec === d && !customOpen ? " is-on" : ""}`}
              onClick={() => {
                setCustomOpen(false);
                setDurationSec(d);
              }}
            >
              {d}s
            </button>
          ))}
          <button
            type="button"
            className={`chip${customOpen ? " is-on" : ""}`}
            onClick={() => setCustomOpen((v) => !v)}
          >
            Custom
          </button>
          {customOpen && (
            <input
              className="tt-custom"
              type="number"
              min={5}
              max={600}
              value={durationSec}
              onChange={(e) =>
                setDurationSec(Math.max(5, Math.min(600, Number(e.target.value) || 5)))
              }
              aria-label="Custom duration in seconds"
            />
          )}

          <span className="tt-sep" />

          <button
            type="button"
            className={`chip${punctuation ? " is-on" : ""}`}
            onClick={() => setPunctuation((v) => !v)}
            aria-pressed={punctuation}
          >
            ! punctuation
          </button>
          <button
            type="button"
            className={`chip${numbers ? " is-on" : ""}`}
            onClick={() => setNumbers((v) => !v)}
            aria-pressed={numbers}
          >
            # numbers
          </button>
        </div>

        <span className="tt-sep" />

        <button
          type="button"
          className="icon-btn"
          onClick={reset}
          title="Restart (Tab)"
          aria-label="Restart test"
        >
          ↻
        </button>
      </div>

      <div className="tt-status">
        <Metric label="Time" value={status === "idle" ? `${durationSec}s` : `${timeLeft}s`} />
        <Metric label="WPM" value={String(live.wpm)} accent />
        <Metric label="Acc" value={`${live.accuracy}%`} />
      </div>

      {status !== "done" ? (
        <div className="tt-prompt-wrap">
          <div className={shake ? "shake-wrap shake" : "shake-wrap"}>
            <TypingPrompt target={target} typed={typed} dim={status === "idle"} />
          </div>
          {status === "idle" && typed.length === 0 && (
            <div className="tt-startcue">
              <div className="tt-startcue-inner">
                <span className="tt-startcue-main">Press any key to start</span>
                <span className="tt-startcue-sub">🔊 sound on · {switchProfile.name}</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        result && (
          <div className="tt-results" aria-live="polite">
            <div className="tt-result-grid">
              <Metric label="WPM" value={String(result.wpm)} big accent />
              <Metric label="Accuracy" value={`${result.accuracy}%`} big />
              <Metric label="Consistency" value={`${result.consistency}%`} big />
              <Metric label="Raw" value={String(result.rawWpm)} big />
              <Metric label="Errors" value={String(result.incorrectChars)} big />
            </div>

            {result.wpmSeries && result.wpmSeries.length > 1 && (
              <WpmGraph series={result.wpmSeries} />
            )}

            <div className="tt-result-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => copy(buildResultUrl(toShared(result)), "Share link copied!")}
              >
                Copy share link
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => copy(resultSummary(toShared(result)), "Summary copied!")}
              >
                Copy summary
              </button>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  downloadResultCard(toShared(result), {
                    switchName: switchProfile.name,
                    layoutName: layout.name,
                    colorwayName: colorway.name,
                  })
                }
              >
                Download card
              </button>
              <button type="button" className="btn" onClick={reset}>
                Try again
              </button>
            </div>
            <p className="tt-share-msg" aria-live="polite">{shareMsg}</p>
          </div>
        )
      )}

      <p className="tt-hint">
        {status === "idle"
          ? "Just start typing to begin"
          : status === "running"
            ? "Keep going…"
            : "Saved to your history"}
        <span className="kbd-hint">
          🔊 {switchProfile.name} · <kbd>tab</kbd> restart · <kbd>space</kbd> skips word
        </span>
      </p>

      <div className="tt-keyboard">
        <ScaleToFit>
          <Keyboard
            layout={layout}
            active={activeIds}
            colorway={colorway}
            onPress={() => {}}
            onRelease={() => {}}
          />
        </ScaleToFit>
      </div>
    </section>
  );
}

/** Small per-second WPM line chart for the results screen. */
function WpmGraph({ series }: { series: number[] }) {
  const W = 560;
  const H = 130;
  const padL = 30;
  const padB = 18;
  const padT = 10;
  const max = Math.max(...series, 1) * 1.1;
  const x = (i: number) =>
    padL + (series.length > 1 ? (i / (series.length - 1)) * (W - padL - 10) : 0);
  const y = (v: number) => H - padB - (v / max) * (H - padT - padB);
  const line = series.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `${padL},${H - padB} ${line} ${x(series.length - 1)},${H - padB}`;

  return (
    <div className="wpm-graph">
      <p className="wpm-graph-title">WPM over the run</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label="WPM over time">
        <defs>
          <linearGradient id="wpmFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#wpmFill)" />
        <polyline
          points={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[0, max / 2, max].map((t, i) => (
          <text key={i} x={2} y={y(t) + 4} className="chart-axis">
            {Math.round(t)}
          </text>
        ))}
      </svg>
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
  big,
}: {
  label: string;
  value: string;
  accent?: boolean;
  big?: boolean;
}) {
  return (
    <div className={`metric${big ? " metric-big" : ""}`}>
      <span className={`metric-value${accent ? " accent" : ""}`}>{value}</span>
      <span className="metric-label">{label}</span>
    </div>
  );
}
