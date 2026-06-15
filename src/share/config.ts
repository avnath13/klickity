import type { KeyboardConfig } from "../types";

/**
 * Shareable config link encoding (PRD §3.5). Encodes the full keyboard config
 * into a compact, URL-safe string and back. For the scaffold this is a
 * base64url-encoded JSON payload in the `?c=` query param; the PRD notes that
 * very long configs can later move to DB-backed short-links.
 */
export function encodeConfig(cfg: KeyboardConfig): string {
  const json = JSON.stringify(cfg);
  return base64UrlEncode(json);
}

export function decodeConfig(token: string): KeyboardConfig | null {
  try {
    const json = base64UrlDecode(token);
    const obj = JSON.parse(json) as Partial<KeyboardConfig>;
    if (!obj.switchId || !obj.layoutId) return null;
    return {
      switchId: obj.switchId,
      layoutId: obj.layoutId,
      colorwayId: obj.colorwayId ?? "graphite",
      volume: typeof obj.volume === "number" ? obj.volume : 0.7,
      muted: !!obj.muted,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(cfg: KeyboardConfig): string {
  const base =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "https://klickity.app/";
  return `${base}?c=${encodeConfig(cfg)}`;
}

export function readConfigFromUrl(): KeyboardConfig | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get("c");
  return token ? decodeConfig(token) : null;
}

function base64UrlEncode(str: string): string {
  const b64 = btoa(unescape(encodeURIComponent(str)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(token: string): string {
  const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
  return decodeURIComponent(escape(atob(b64)));
}
