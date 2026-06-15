import type { TestResult } from "../backend";
import { getSwitch } from "../data/switches";
import { getLayout } from "../data/layouts";
import { getColorway } from "../data/colorways";
import { base64UrlEncode, base64UrlDecode } from "./base64";

/** Subset of a result needed to display + reconstruct a shared result. */
export interface SharedResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  durationSec: number;
  totalChars: number;
  switchId: string;
  layoutId: string;
  colorwayId: string;
}

export function toShared(r: TestResult): SharedResult {
  return {
    wpm: r.wpm,
    rawWpm: r.rawWpm,
    accuracy: r.accuracy,
    consistency: r.consistency,
    durationSec: r.durationSec,
    totalChars: r.totalChars,
    switchId: r.switchId,
    layoutId: r.layoutId,
    colorwayId: r.colorwayId,
  };
}

// Compact short-key payload to keep links small.
function encodeResult(r: SharedResult): string {
  const compact = {
    w: r.wpm, r: r.rawWpm, a: r.accuracy, c: r.consistency,
    d: r.durationSec, t: r.totalChars, s: r.switchId, l: r.layoutId, k: r.colorwayId,
  };
  return base64UrlEncode(JSON.stringify(compact));
}

export function decodeResult(token: string): SharedResult | null {
  try {
    const o = JSON.parse(base64UrlDecode(token));
    if (typeof o.w !== "number") return null;
    return {
      wpm: o.w, rawWpm: o.r ?? o.w, accuracy: o.a ?? 0, consistency: o.c ?? 0,
      durationSec: o.d ?? 30, totalChars: o.t ?? 0,
      switchId: o.s ?? "cream", layoutId: o.l ?? "ansi-60", colorwayId: o.k ?? "classic-beige",
    };
  } catch {
    return null;
  }
}

function baseUrl(): string {
  return typeof window !== "undefined"
    ? `${window.location.origin}${window.location.pathname}`
    : "https://klickity.app/";
}

export function buildResultUrl(r: SharedResult): string {
  return `${baseUrl()}?r=${encodeResult(r)}`;
}

export function readResultFromUrl(): SharedResult | null {
  if (typeof window === "undefined") return null;
  const token = new URLSearchParams(window.location.search).get("r");
  return token ? decodeResult(token) : null;
}

/** Human-readable summary for copy-to-clipboard / social. */
export function resultSummary(r: SharedResult): string {
  const sw = getSwitch(r.switchId).name;
  const lay = getLayout(r.layoutId).name;
  const cw = getColorway(r.colorwayId).name;
  return (
    `Klickity — ${r.wpm} WPM · ${r.accuracy}% acc · ${r.consistency}% consistency · ${r.durationSec}s\n` +
    `Setup: ${sw} · ${lay} · ${cw}\n` +
    buildResultUrl(r)
  );
}
