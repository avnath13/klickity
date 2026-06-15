// Local data types. History is stored entirely in the browser.

export interface TestResult {
  id: string;
  /** Test mode — only timed for now. */
  mode: "timed";
  durationSec: number;
  wpm: number;
  rawWpm: number;
  /** 0..100 */
  accuracy: number;
  /** 0..100 — evenness of typing rhythm. */
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  switchId: string;
  layoutId: string;
  colorwayId: string;
  /** ISO timestamp. */
  createdAt: string;
  /** Per-second net WPM samples during the test (for the results graph). */
  wpmSeries?: number[];
}

/**
 * Local store contract. `localBackend` implements this against localStorage.
 * Kept behind an interface so storage can evolve without touching the UI.
 */
export interface Store {
  saveResult(result: Omit<TestResult, "id" | "createdAt">): TestResult;
  listResults(): TestResult[];
  clearResults(): void;
  /** Subscribe to result changes. Returns an unsubscribe fn. */
  subscribe(listener: () => void): () => void;
}
