// Distinct keycap colorways. Each defines the case plus three keycap colors:
// alpha (letters/numbers), mod (modifier keys like Shift/Ctrl/Enter), and an
// accent (a few highlight keys, e.g. Esc/Enter) for a real keyboard look.
export interface Colorway {
  id: string;
  name: string;
  /** Case / chassis color. */
  case: string;
  /** Inner plate color behind the keys. */
  plate: string;
  /** Alpha keycap color. */
  alpha: string;
  /** Alpha legend text color. */
  alphaText: string;
  /** Modifier keycap color. */
  mod: string;
  /** Modifier legend text color. */
  modText: string;
  /** Accent keycap color (Esc / Enter). */
  accent: string;
  /** Accent legend text color. */
  accentText: string;
}

export const COLORWAYS: Colorway[] = [
  {
    id: "classic-beige",
    name: "Classic Beige",
    case: "#d8d2c4",
    plate: "#bdb6a6",
    alpha: "#f3efe6",
    alphaText: "#3b382f",
    mod: "#cfc7b5",
    modText: "#3b382f",
    accent: "#8c8475",
    accentText: "#fdfcf8",
  },
  {
    id: "dolch",
    name: "Dolch",
    case: "#1c1d21",
    plate: "#0e0f12",
    alpha: "#34373d",
    alphaText: "#e9ebef",
    mod: "#212327",
    modText: "#cdd0d6",
    accent: "#f2a93b",
    accentText: "#231603",
  },
  {
    id: "navy-coral",
    name: "Navy / Coral",
    case: "#20283a",
    plate: "#161c29",
    alpha: "#2e3a52",
    alphaText: "#eef2f8",
    mod: "#3a4a68",
    modText: "#eef2f8",
    accent: "#ff6f61",
    accentText: "#2a0c08",
  },
  {
    id: "mint",
    name: "Mint",
    case: "#9ec9b6",
    plate: "#7fb3a0",
    alpha: "#eef7f1",
    alphaText: "#234034",
    mod: "#bfe0d0",
    modText: "#234034",
    accent: "#f5a623",
    accentText: "#3a2603",
  },
  {
    id: "lavender",
    name: "Lavender",
    case: "#5b5270",
    plate: "#453d5c",
    alpha: "#e9e4f5",
    alphaText: "#37305a",
    mod: "#b9add6",
    modText: "#2e2750",
    accent: "#8a6cff",
    accentText: "#f4f1ff",
  },
  {
    id: "graphite",
    name: "Graphite",
    case: "#1b1c20",
    plate: "#101116",
    alpha: "#2b2d33",
    alphaText: "#e7e9ee",
    mod: "#222429",
    modText: "#c7cad1",
    accent: "#6ee7b7",
    accentText: "#04231a",
  },
];

export const DEFAULT_COLORWAY_ID = "classic-beige";

export function getColorway(id: string): Colorway {
  return COLORWAYS.find((c) => c.id === id) ?? COLORWAYS[0];
}
