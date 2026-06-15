import { useEffect, useState } from "react";
import type { KeyboardConfig } from "./types";
import { useTheme } from "./hooks/useTheme";
import { getSwitch, DEFAULT_SWITCH_ID } from "./data/switches";
import { getLayout, DEFAULT_LAYOUT_ID } from "./data/layouts";
import { getColorway, DEFAULT_COLORWAY_ID } from "./data/colorways";
import { soundEngine } from "./audio/SoundEngine";
import { Simulator } from "./components/Simulator";
import { TypingTest } from "./components/TypingTest";
import { History } from "./components/History";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { buildShareUrl, readConfigFromUrl } from "./share/config";
import { readResultFromUrl } from "./share/result";
import { SharedResultBanner } from "./components/SharedResultBanner";

type View = "test" | "simulator" | "history";

const VIEWS: Array<{ id: View; label: string }> = [
  { id: "test", label: "Typing Test" },
  { id: "simulator", label: "Simulator" },
  { id: "history", label: "History" },
];

const DEFAULT_CONFIG: KeyboardConfig = {
  switchId: DEFAULT_SWITCH_ID,
  layoutId: DEFAULT_LAYOUT_ID,
  colorwayId: DEFAULT_COLORWAY_ID,
  volume: 0.7,
  muted: false,
};

export default function App() {
  const [config, setConfig] = useState<KeyboardConfig>(
    () => readConfigFromUrl() ?? DEFAULT_CONFIG
  );
  const [shareStatus, setShareStatus] = useState("");
  const [view, setView] = useState<View>("test");
  const [shared, setShared] = useState(() => readResultFromUrl());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();

  const layout = getLayout(config.layoutId);
  const switchProfile = getSwitch(config.switchId);
  const colorway = getColorway(config.colorwayId);

  // Keep the audio engine in sync with volume/mute.
  useEffect(() => {
    soundEngine.setVolume(config.volume);
  }, [config.volume]);
  useEffect(() => {
    soundEngine.setMuted(config.muted);
  }, [config.muted]);

  // Warm the sample cache whenever the selected switch changes.
  useEffect(() => {
    void soundEngine.preloadSwitch(switchProfile.sampleId);
  }, [switchProfile.sampleId]);

  // Global shortcut: ⌘K / Ctrl+K toggles Setup, Esc closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDrawerOpen((o) => !o);
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const update = (patch: Partial<KeyboardConfig>) =>
    setConfig((c) => ({ ...c, ...patch }));

  const handleShare = async () => {
    const url = buildShareUrl(config);
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Link copied to clipboard.");
    } catch {
      setShareStatus(url);
    }
    window.setTimeout(() => setShareStatus(""), 4000);
  };

  const dismissShared = () => {
    setShared(null);
    // Strip ?r= from the URL without reloading.
    window.history.replaceState(null, "", window.location.pathname);
  };

  const applySharedSetup = () => {
    if (!shared) return;
    update({
      switchId: shared.switchId,
      layoutId: shared.layoutId,
      colorwayId: shared.colorwayId,
    });
    dismissShared();
  };

  const unsupported = !soundEngine.supported;

  return (
    <div className="app">
      <div className="aurora" aria-hidden="true">
        <span className="aurora-blob a1" />
        <span className="aurora-blob a2" />
        <span className="aurora-blob a3" />
      </div>

      <header className="app-header">
        <div>
          <h1 className="brand">Klickity</h1>
          <p className="tagline">
            Hear &amp; feel <em>mechanical keyboards</em> in your browser.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open keyboard setup"
            title="Keyboard setup (⌘K / Ctrl+K)"
          >
            ⚙ Setup <span className="kbd-chip">⌘K</span>
          </button>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀ Light" : "☾ Dark"}
          </button>
        </div>
      </header>

      <nav className="tabs">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`tab${view === v.id ? " is-on" : ""}`}
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </nav>

      {unsupported && (
        <p className="warning">
          Your browser doesn&apos;t support the Web Audio API, so sound is
          disabled. The visual keyboard still works.
        </p>
      )}

      <p className="mobile-note">
        Klickity is best on a desktop with a physical keyboard — that's where
        the sound and feel come alive.
      </p>

      {shared && (
        <SharedResultBanner
          result={shared}
          onTrySetup={applySharedSetup}
          onDismiss={dismissShared}
        />
      )}

      {view === "simulator" && <Simulator config={config} />}
      {view === "test" && (
        <TypingTest
          config={config}
          switchProfile={switchProfile}
          layout={layout}
          colorway={colorway}
          active={view === "test"}
        />
      )}
      {view === "history" && <History />}

      <SettingsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        config={config}
        onChange={update}
        onShare={handleShare}
        shareStatus={shareStatus}
      />

      <footer className="app-footer">
        <span>Klickity · local typing playground</span>
      </footer>
    </div>
  );
}
