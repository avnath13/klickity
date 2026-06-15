import type { KeyDef, LayoutDef } from "../types";

// Small helpers to keep layout definitions terse and readable.
const k = (
  id: string,
  label: string,
  codes: string[],
  opts: Partial<KeyDef> = {}
): KeyDef => ({ id, label, codes, ...opts });

// Alpha helper: label === uppercase letter, code === Key<L>.
const a = (letter: string): KeyDef =>
  k(letter.toLowerCase(), letter, [`Key${letter}`]);

const ANSI_60: LayoutDef = {
  id: "ansi-60",
  name: "60% (ANSI)",
  kind: "60",
  standard: "ansi",
  rows: [
    {
      keys: [
        k("grave", "`", ["Backquote"], { shiftLabel: "~" }),
        k("1", "1", ["Digit1"], { shiftLabel: "!" }),
        k("2", "2", ["Digit2"], { shiftLabel: "@" }),
        k("3", "3", ["Digit3"], { shiftLabel: "#" }),
        k("4", "4", ["Digit4"], { shiftLabel: "$" }),
        k("5", "5", ["Digit5"], { shiftLabel: "%" }),
        k("6", "6", ["Digit6"], { shiftLabel: "^" }),
        k("7", "7", ["Digit7"], { shiftLabel: "&" }),
        k("8", "8", ["Digit8"], { shiftLabel: "*" }),
        k("9", "9", ["Digit9"], { shiftLabel: "(" }),
        k("0", "0", ["Digit0"], { shiftLabel: ")" }),
        k("minus", "-", ["Minus"], { shiftLabel: "_" }),
        k("equal", "=", ["Equal"], { shiftLabel: "+" }),
        k("backspace", "Backspace", ["Backspace"], { w: 2, stabilized: true }),
      ],
    },
    {
      keys: [
        k("tab", "Tab", ["Tab"], { w: 1.5 }),
        a("Q"), a("W"), a("E"), a("R"), a("T"), a("Y"), a("U"), a("I"), a("O"), a("P"),
        k("lbracket", "[", ["BracketLeft"], { shiftLabel: "{" }),
        k("rbracket", "]", ["BracketRight"], { shiftLabel: "}" }),
        k("backslash", "\\", ["Backslash"], { w: 1.5, shiftLabel: "|" }),
      ],
    },
    {
      keys: [
        k("caps", "Caps", ["CapsLock"], { w: 1.75 }),
        a("A"), a("S"), a("D"), a("F"), a("G"), a("H"), a("J"), a("K"), a("L"),
        k("semicolon", ";", ["Semicolon"], { shiftLabel: ":" }),
        k("quote", "'", ["Quote"], { shiftLabel: "\"" }),
        k("enter", "Enter", ["Enter"], { w: 2.25, stabilized: true }),
      ],
    },
    {
      keys: [
        k("lshift", "Shift", ["ShiftLeft"], { w: 2.25, stabilized: true }),
        a("Z"), a("X"), a("C"), a("V"), a("B"), a("N"), a("M"),
        k("comma", ",", ["Comma"], { shiftLabel: "<" }),
        k("period", ".", ["Period"], { shiftLabel: ">" }),
        k("slash", "/", ["Slash"], { shiftLabel: "?" }),
        k("rshift", "Shift", ["ShiftRight"], { w: 2.75, stabilized: true }),
      ],
    },
    {
      keys: [
        k("lctrl", "Ctrl", ["ControlLeft"], { w: 1.25 }),
        k("lmeta", "Win", ["MetaLeft"], { w: 1.25 }),
        k("lalt", "Alt", ["AltLeft"], { w: 1.25 }),
        k("space", "", ["Space"], { w: 6.25, stabilized: true }),
        k("ralt", "Alt", ["AltRight"], { w: 1.25 }),
        k("rmeta", "Win", ["MetaRight"], { w: 1.25 }),
        k("menu", "Menu", ["ContextMenu"], { w: 1.25 }),
        k("rctrl", "Ctrl", ["ControlRight"], { w: 1.25 }),
      ],
    },
  ],
};

// ISO 60%: extra IntlBackslash key by left shift, relocated backslash, and a
// wide Enter. (The classic ISO tall-enter spans two rows; the scaffold
// approximates it as a wide Enter — a TODO for the multi-row key renderer.)
const ISO_60: LayoutDef = {
  id: "iso-60",
  name: "60% (ISO)",
  kind: "60",
  standard: "iso",
  rows: [
    { keys: ANSI_60.rows[0].keys },
    {
      keys: [
        k("tab", "Tab", ["Tab"], { w: 1.5 }),
        a("Q"), a("W"), a("E"), a("R"), a("T"), a("Y"), a("U"), a("I"), a("O"), a("P"),
        k("lbracket", "[", ["BracketLeft"], { shiftLabel: "{" }),
        k("rbracket", "]", ["BracketRight"], { shiftLabel: "}" }),
        k("enter", "Enter", ["Enter"], { w: 1.5, stabilized: true }),
      ],
    },
    {
      keys: [
        k("caps", "Caps", ["CapsLock"], { w: 1.75 }),
        a("A"), a("S"), a("D"), a("F"), a("G"), a("H"), a("J"), a("K"), a("L"),
        k("semicolon", ";", ["Semicolon"], { shiftLabel: ":" }),
        k("quote", "'", ["Quote"], { shiftLabel: "@" }),
        k("hash", "#", ["Backslash"], { shiftLabel: "~" }),
      ],
    },
    {
      keys: [
        k("lshift", "Shift", ["ShiftLeft"], { w: 1.25, stabilized: true }),
        k("intl", "\\", ["IntlBackslash"], { shiftLabel: "|" }),
        a("Z"), a("X"), a("C"), a("V"), a("B"), a("N"), a("M"),
        k("comma", ",", ["Comma"], { shiftLabel: "<" }),
        k("period", ".", ["Period"], { shiftLabel: ">" }),
        k("slash", "/", ["Slash"], { shiftLabel: "?" }),
        k("rshift", "Shift", ["ShiftRight"], { w: 2.75, stabilized: true }),
      ],
    },
    { keys: ANSI_60.rows[4].keys },
  ],
};

// 40% ortholinear grid — demonstrates the data-driven ortho/40% support.
const ORTHO_40: LayoutDef = {
  id: "ortho-40",
  name: "40% Ortho",
  kind: "ortho",
  standard: "ortho",
  rows: [
    { keys: [a("Q"), a("W"), a("E"), a("R"), a("T"), a("Y"), a("U"), a("I"), a("O"), a("P")] },
    {
      offset: 0.25,
      keys: [a("A"), a("S"), a("D"), a("F"), a("G"), a("H"), a("J"), a("K"), a("L"),
        k("enter", "Enter", ["Enter"], { stabilized: true })],
    },
    {
      offset: 0.75,
      keys: [a("Z"), a("X"), a("C"), a("V"), a("B"), a("N"), a("M"),
        k("comma", ",", ["Comma"]),
        k("period", ".", ["Period"]),
        k("slash", "/", ["Slash"])],
    },
    {
      keys: [
        k("lctrl", "Ctrl", ["ControlLeft"]),
        k("lmeta", "Win", ["MetaLeft"]),
        k("lalt", "Alt", ["AltLeft"]),
        k("space", "Space", ["Space"], { w: 4, stabilized: true }),
        k("ralt", "Alt", ["AltRight"]),
        k("fn", "Fn", []),
        k("rctrl", "Ctrl", ["ControlRight"]),
      ],
    },
  ],
};

export const LAYOUTS: LayoutDef[] = [ANSI_60, ISO_60, ORTHO_40];

export const DEFAULT_LAYOUT_ID = "ansi-60";

export function getLayout(id: string): LayoutDef {
  return LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
}

/** Map a KeyboardEvent.code to a key id within a layout, or null. */
export function codeToKeyId(layout: LayoutDef, code: string): string | null {
  for (const row of layout.rows) {
    for (const key of row.keys) {
      if (key.codes.includes(code)) return key.id;
    }
  }
  return null;
}

import type { SoundKind } from "../audio/SoundEngine";

export interface KeyMeta {
  /** Row index within the layout (0 = top), drives the GENERIC_R{n} sample. */
  rowIndex: number;
  /** Which sample family to play (special keys get dedicated samples). */
  kind: SoundKind;
}

/** Look up the sound metadata for a key id within a layout. */
export function keyMeta(layout: LayoutDef, keyId: string): KeyMeta | null {
  for (let r = 0; r < layout.rows.length; r++) {
    for (const key of layout.rows[r].keys) {
      if (key.id === keyId) {
        return { rowIndex: r, kind: soundKindFor(key.id) };
      }
    }
  }
  return null;
}

function soundKindFor(keyId: string): SoundKind {
  if (keyId === "space") return "SPACE";
  if (keyId === "enter") return "ENTER";
  if (keyId === "backspace") return "BACKSPACE";
  return "GENERIC";
}
