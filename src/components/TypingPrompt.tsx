import { useLayoutEffect, useMemo, useRef, useState } from "react";

interface Props {
  target: string;
  typed: string;
  dim?: boolean;
}

interface Seg {
  type: "word" | "space";
  chars: { ch: string; idx: number }[];
}

/**
 * Renders the typing prompt with word wrapping, a smoothly gliding caret, and
 * line-by-line vertical scrolling (the active line is kept vertically centered).
 * The caret position is measured from the DOM so it tracks proportional fonts.
 */
export function TypingPrompt({ target, typed, dim }: Props) {
  const innerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLSpanElement>(null);
  const [caret, setCaret] = useState({ x: 0, y: 0, h: 30 });
  const [shift, setShift] = useState(0);

  // Group characters into words + breakable spaces (words won't split).
  const segments = useMemo<Seg[]>(() => {
    const segs: Seg[] = [];
    let word: { ch: string; idx: number }[] = [];
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (ch === " ") {
        if (word.length) {
          segs.push({ type: "word", chars: word });
          word = [];
        }
        segs.push({ type: "space", chars: [{ ch: " ", idx: i }] });
      } else {
        word.push({ ch, idx: i });
      }
    }
    if (word.length) segs.push({ type: "word", chars: word });
    return segs;
  }, [target]);

  useLayoutEffect(() => {
    const el = activeRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    // Real line pitch comes from the computed line-height, NOT the glyph's
    // offsetHeight (which is only the font box and underestimates the pitch,
    // throwing off the line index and clipping the active line).
    const computed = parseFloat(getComputedStyle(inner).lineHeight);
    const pitch = Number.isFinite(computed) && computed > 0 ? computed : el.offsetHeight || 30;
    // Caret height tracks the glyph box so it stays text-sized.
    setCaret({ x: el.offsetLeft, y: el.offsetTop, h: el.offsetHeight || pitch });
    const line = Math.round(el.offsetTop / pitch);
    // Center the active line: keep one line visible above it (once past line 0)
    // so the line being typed sits in the middle of the prompt window.
    setShift(Math.max(0, line - 1) * pitch);
  }, [typed, target, segments]);

  const renderChar = (ch: string, idx: number, key: string | number) => {
    const isActive = idx === typed.length;
    let cls = "ch";
    if (idx < typed.length) cls += typed[idx] === target[idx] ? " ok" : " bad";
    return (
      <span key={key} ref={isActive ? activeRef : undefined} className={cls}>
        {ch}
      </span>
    );
  };

  return (
    <div className={`tt-prompt${dim ? " is-dim" : ""}`} aria-label="typing prompt">
      <div
        className="tt-words"
        ref={innerRef}
        style={{ transform: `translateY(${-shift}px)` }}
      >
        {segments.map((seg, si) =>
          seg.type === "space" ? (
            // Unique top-level key namespace (avoids colliding with word keys).
            renderChar(" ", seg.chars[0].idx, `s${si}`)
          ) : (
            <span className="tt-word" key={`w${si}`}>
              {seg.chars.map((c) => renderChar(c.ch, c.idx, c.idx))}
            </span>
          )
        )}
      </div>
      <span
        className="tt-caret"
        style={{
          transform: `translate(${caret.x}px, ${caret.y - shift}px)`,
          height: caret.h * 0.74,
          marginTop: caret.h * 0.13,
        }}
      />
    </div>
  );
}
