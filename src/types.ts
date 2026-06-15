// Core domain types for Klickity.

export type SwitchType = "linear" | "tactile" | "clicky";

/**
 * A switch sound profile. Each profile maps to a folder of recorded samples
 * under `public/sounds/<sampleId>/` (sourced from kbsim, MIT — see
 * public/sounds/NOTICE.md). The SoundEngine loads/plays those .mp3 samples.
 */
export interface SwitchProfile {
  id: string;
  name: string;
  type: SwitchType;
  /** Folder name under public/sounds containing this switch's samples. */
  sampleId: string;
  /** Relative loudness 0..1, used for newcomer guidance. */
  loudness: number;
  description: string;
}

/** A single key in a layout definition. */
export interface KeyDef {
  /** Stable id, unique within a layout. */
  id: string;
  /** Primary legend shown on the key. */
  label: string;
  /** Optional shifted legend (top of key). */
  shiftLabel?: string;
  /**
   * KeyboardEvent.code values this key responds to (physical-key routing).
   * Empty array = on-screen only (no physical equivalent).
   */
  codes: string[];
  /** Width in units (1u = standard alpha key). Default 1. */
  w?: number;
  /** Whether this is a large/stabilized key (different sound treatment). */
  stabilized?: boolean;
}

/** A row of keys, or a gap spacer between split halves. */
export interface KeyRow {
  keys: KeyDef[];
  /** Extra left offset in units (for staggered/ortho/split positioning). */
  offset?: number;
}

export type LayoutKind =
  | "fullsize"
  | "tkl"
  | "75"
  | "65"
  | "60"
  | "40"
  | "ortho"
  | "split";

export interface LayoutDef {
  id: string;
  name: string;
  kind: LayoutKind;
  /** "ansi" | "iso" | "ortho" | "split" — affects enter/shift shapes. */
  standard: "ansi" | "iso" | "ortho" | "split";
  rows: KeyRow[];
}

export interface KeyboardConfig {
  switchId: string;
  layoutId: string;
  /** Visual colorway id (cosmetic only in the scaffold). */
  colorwayId: string;
  /** 0..1 master volume. */
  volume: number;
  muted: boolean;
}
