import { useEffect, useRef } from "react";
import type { KeyboardConfig } from "../types";
import { SWITCHES, getSwitch } from "../data/switches";
import { LAYOUTS } from "../data/layouts";
import { COLORWAYS } from "../data/colorways";

const FOCUSABLE =
  'button, [href], select, input, [tabindex]:not([tabindex="-1"])';

interface Props {
  open: boolean;
  onClose: () => void;
  config: KeyboardConfig;
  onChange: (patch: Partial<KeyboardConfig>) => void;
  onShare: () => void;
  shareStatus: string;
}

/** Slide-out side panel holding all keyboard configuration. */
export function SettingsDrawer({
  open,
  onClose,
  config,
  onChange,
  onShare,
  shareStatus,
}: Props) {
  const sw = getSwitch(config.switchId);
  const asideRef = useRef<HTMLElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  // Manage focus: trap inside the drawer while open, restore on close.
  useEffect(() => {
    // `inert` keeps the off-screen drawer out of the tab order when closed.
    asideRef.current?.toggleAttribute("inert", !open);
    if (open) {
      prevFocus.current = document.activeElement as HTMLElement;
      const first = asideRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    } else {
      prevFocus.current?.focus?.();
    }
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !asideRef.current) return;
    const items = Array.from(
      asideRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
    ).filter((el) => !el.hasAttribute("disabled"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <div
        className={`drawer-backdrop${open ? " open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={asideRef}
        className={`drawer${open ? " open" : ""}`}
        aria-hidden={!open}
        aria-label="Keyboard settings"
        role="dialog"
        aria-modal="true"
        onKeyDown={onKeyDown}
      >
        <div className="drawer-head">
          <h2>Setup</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close settings"
            title="Close (Esc)"
          >
            ✕
          </button>
        </div>
        <p className="drawer-shortcut">
          Toggle anytime with <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd>
        </p>

        <div className="drawer-field">
          <label htmlFor="d-switch">Switch</label>
          <select
            id="d-switch"
            value={config.switchId}
            onChange={(e) => onChange({ switchId: e.target.value })}
          >
            {SWITCHES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.type}
              </option>
            ))}
          </select>
          <p className="drawer-hint">{sw.description}</p>
        </div>

        <div className="drawer-field">
          <label htmlFor="d-layout">Layout</label>
          <select
            id="d-layout"
            value={config.layoutId}
            onChange={(e) => onChange({ layoutId: e.target.value })}
          >
            {LAYOUTS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="drawer-field">
          <label htmlFor="d-colorway">Colorway</label>
          <select
            id="d-colorway"
            value={config.colorwayId}
            onChange={(e) => onChange({ colorwayId: e.target.value })}
          >
            {COLORWAYS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="drawer-field">
          <label htmlFor="d-vol">Volume</label>
          <div className="drawer-vol">
            <button
              type="button"
              className="icon-btn"
              onClick={() => onChange({ muted: !config.muted })}
              aria-label={config.muted ? "Unmute" : "Mute"}
            >
              {config.muted ? "🔇" : "🔊"}
            </button>
            <input
              id="d-vol"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={config.volume}
              onChange={(e) => onChange({ volume: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn btn-primary" onClick={onShare}>
            Copy share link
          </button>
          {shareStatus && <p className="drawer-status">{shareStatus}</p>}
        </div>
      </aside>
    </>
  );
}
