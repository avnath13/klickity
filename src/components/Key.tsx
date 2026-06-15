import type { CSSProperties } from "react";
import type { KeyDef } from "../types";
import type { Colorway } from "../data/colorways";
import { lighten, darken } from "../utils/color";

export const UNIT = 62; // px per 1u
export const GAP = 8;

type Role = "alpha" | "mod" | "accent";

function roleOf(keyDef: KeyDef): Role {
  if (keyDef.id === "enter" || keyDef.id === "esc") return "accent";
  // Single-character legends (letters, numbers, symbols) are alphas.
  if (keyDef.label.length === 1) return "alpha";
  return "mod";
}

interface Props {
  keyDef: KeyDef;
  active: boolean;
  colorway: Colorway;
  onPress: (id: string) => void;
  onRelease: (id: string) => void;
}

export function Key({ keyDef, active, colorway, onPress, onRelease }: Props) {
  const w = keyDef.w ?? 1;
  const width = w * UNIT + (w - 1) * GAP;

  const role = roleOf(keyDef);
  const base =
    role === "accent" ? colorway.accent : role === "mod" ? colorway.mod : colorway.alpha;
  const text =
    role === "accent"
      ? colorway.accentText
      : role === "mod"
        ? colorway.modText
        : colorway.alphaText;

  // Derive a sculpted keycap: lighter dished top, base sides, dark skirt.
  const style = {
    width,
    "--cap-top": lighten(base, 0.12),
    "--cap-mid": base,
    "--cap-bottom": darken(base, 0.1),
    "--cap-skirt": darken(base, 0.32),
    "--cap-text": text,
  } as CSSProperties;

  return (
    <button
      type="button"
      className={`kb-key${active ? " is-active" : ""}`}
      style={style}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress(keyDef.id);
      }}
      onPointerUp={() => onRelease(keyDef.id)}
      onPointerLeave={() => active && onRelease(keyDef.id)}
      aria-pressed={active}
      aria-label={keyDef.label || keyDef.id}
    >
      <span className="kb-cap">
        {keyDef.shiftLabel && <span className="kb-key-shift">{keyDef.shiftLabel}</span>}
        <span className="kb-key-label">{keyDef.label}</span>
      </span>
    </button>
  );
}
