import { useSyncExternalStore } from "react";
import type { TestResult } from "./types";
import { localBackend } from "./localBackend";

/** Active local store. */
export const backend = localBackend;

export type { TestResult } from "./types";

/** All locally stored results, newest first, reactive. */
export function useResults(): TestResult[] {
  return useSyncExternalStore(
    (cb) => backend.subscribe(cb),
    () => backend.listResults(),
    () => []
  );
}
