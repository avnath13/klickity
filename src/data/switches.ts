import type { SwitchProfile } from "../types";

/**
 * Switch library. Each entry maps to a sample folder under public/sounds/.
 * Samples are from kbsim (MIT) — see public/sounds/NOTICE.md.
 */
export const SWITCHES: SwitchProfile[] = [
  { id: "cream", name: "NovelKeys Creams", type: "linear", sampleId: "cream", loudness: 0.5, description: "Smooth POM linear with a deep, full-bodied clack." },
  { id: "alpaca", name: "Alpacas", type: "linear", sampleId: "alpaca", loudness: 0.45, description: "Popular smooth linear — clean, balanced poppy sound." },
  { id: "turquoise", name: "Turquoise Tealios", type: "linear", sampleId: "turquoise", loudness: 0.4, description: "Refined, quiet linear; soft and rounded." },
  { id: "blackink", name: "Gateron Black Inks", type: "linear", sampleId: "blackink", loudness: 0.5, description: "Deep, marbly linear with a satisfying low pitch." },
  { id: "redink", name: "Gateron Red Inks", type: "linear", sampleId: "redink", loudness: 0.45, description: "Smooth linear, slightly brighter than the Black Inks." },
  { id: "mxblack", name: "Cherry MX Blacks", type: "linear", sampleId: "mxblack", loudness: 0.5, description: "Classic stiff linear; clacky and no-nonsense." },
  { id: "mxbrown", name: "Cherry MX Browns", type: "tactile", sampleId: "mxbrown", loudness: 0.5, description: "The classic light tactile bump." },
  { id: "holypanda", name: "Holy Pandas", type: "tactile", sampleId: "holypanda", loudness: 0.55, description: "Iconic pronounced, rounded tactile thock." },
  { id: "mxblue", name: "Cherry MX Blues", type: "clicky", sampleId: "mxblue", loudness: 0.8, description: "Classic clicky click-jacket; sharp and loud." },
  { id: "boxnavy", name: "Kailh Box Navies", type: "clicky", sampleId: "boxnavy", loudness: 0.9, description: "Heavy, thick, extremely loud click-bar." },
  { id: "buckling", name: "Buckling Spring", type: "clicky", sampleId: "buckling", loudness: 0.9, description: "Vintage IBM Model M buckling-spring clack." },
  { id: "bluealps", name: "SKCM Blue Alps", type: "clicky", sampleId: "bluealps", loudness: 0.75, description: "Vintage clicky Alps; crisp and resonant." },
  { id: "topre", name: "Topre", type: "tactile", sampleId: "topre", loudness: 0.4, description: "Electro-capacitive 'thock' — soft, deep, muted." },
];

export const DEFAULT_SWITCH_ID = "cream";

export function getSwitch(id: string): SwitchProfile {
  return SWITCHES.find((s) => s.id === id) ?? SWITCHES[0];
}
