import type { Store, TestResult } from "./types";

const RESULTS_KEY = "klickity:results";

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore (private mode / quota)
  }
}

class LocalBackend implements Store {
  private listeners = new Set<() => void>();
  // Cached snapshot: reference stays stable between mutations so
  // useSyncExternalStore doesn't loop.
  private results: TestResult[];

  constructor() {
    this.results = read<TestResult[]>(RESULTS_KEY, []);
  }

  private emit(): void {
    this.listeners.forEach((l) => l());
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  saveResult(input: Omit<TestResult, "id" | "createdAt">): TestResult {
    const result: TestResult = {
      ...input,
      id: uid(),
      createdAt: new Date().toISOString(),
    };
    this.results = [result, ...this.results];
    write(RESULTS_KEY, this.results);
    this.emit();
    return result;
  }

  listResults(): TestResult[] {
    return this.results;
  }

  clearResults(): void {
    this.results = [];
    write(RESULTS_KEY, this.results);
    this.emit();
  }
}

export const localBackend = new LocalBackend();
