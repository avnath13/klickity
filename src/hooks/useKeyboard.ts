import { useCallback, useEffect, useRef, useState } from "react";
import type { LayoutDef, SwitchProfile } from "../types";
import { codeToKeyId, keyMeta } from "../data/layouts";
import { soundEngine } from "../audio/SoundEngine";

interface Options {
  layout: LayoutDef;
  switchProfile: SwitchProfile;
}

/**
 * Tracks pressed keys and drives the SoundEngine from both physical keyboard
 * events and on-screen clicks. Plays row-based / special samples for the
 * currently selected switch.
 */
export function useKeyboard({ layout, switchProfile }: Options) {
  const [active, setActive] = useState<Set<string>>(new Set());
  const layoutRef = useRef(layout);
  const switchRef = useRef(switchProfile);
  layoutRef.current = layout;
  switchRef.current = switchProfile;

  const pressKey = useCallback((keyId: string) => {
    const meta = keyMeta(layoutRef.current, keyId);
    if (!meta) return;
    setActive((prev) => {
      if (prev.has(keyId)) return prev; // ignore auto-repeat
      soundEngine.ensureStarted();
      soundEngine.playDown(switchRef.current.sampleId, meta.kind, meta.rowIndex);
      const next = new Set(prev);
      next.add(keyId);
      return next;
    });
  }, []);

  const releaseKey = useCallback((keyId: string) => {
    const meta = keyMeta(layoutRef.current, keyId);
    if (!meta) return;
    setActive((prev) => {
      if (!prev.has(keyId)) return prev;
      soundEngine.playUp(switchRef.current.sampleId, meta.kind);
      const next = new Set(prev);
      next.delete(keyId);
      return next;
    });
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const id = codeToKeyId(layoutRef.current, e.code);
      if (!id) return;
      e.preventDefault();
      pressKey(id);
    };
    const onUp = (e: KeyboardEvent) => {
      const id = codeToKeyId(layoutRef.current, e.code);
      if (!id) return;
      e.preventDefault();
      releaseKey(id);
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [pressKey, releaseKey]);

  return { active, pressKey, releaseKey };
}
