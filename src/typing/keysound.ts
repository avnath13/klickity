import type { SoundKind } from "../audio/SoundEngine";

// Map a typed character to a (sound family, keyboard row) for sample playback.
// Rows mirror the kbsim GENERIC_R0..R4 convention (0 = number row).
const ROW_CHARS: Record<number, string> = {
  0: "1234567890-=`!@#$%^&*()_+~",
  1: "qwertyuiop[]\\{}|",
  2: "asdfghjkl;':\"",
  3: "zxcvbnm,./<>?",
};

const CHAR_ROW = new Map<string, number>();
for (const [row, chars] of Object.entries(ROW_CHARS)) {
  for (const c of chars) CHAR_ROW.set(c, Number(row));
}

export interface CharSound {
  kind: SoundKind;
  row: number;
}

/** Determine which sample to play for a typed character. */
export function soundForChar(ch: string): CharSound {
  if (ch === " ") return { kind: "SPACE", row: 4 };
  const lower = ch.toLowerCase();
  const row = CHAR_ROW.get(lower);
  return { kind: "GENERIC", row: row ?? 2 };
}
