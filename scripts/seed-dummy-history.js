// Dummy typing history for screenshots/demos.
// Shared by the screenshot script and usable by hand in the browser console:
//   copy(JSON.stringify(window.__klickitySeed()))  // then paste into localStorage
// or just run scripts/screenshots.mjs which injects it for you.

export function dummyResults() {
  const switches = ["cream", "holypanda", "mxblue", "alpaca", "boxnavy"];
  const layouts = ["ansi-60", "iso-60", "ortho-40"];
  const colorways = ["classic-beige", "dolch", "navy-coral", "mint"];
  const durations = [15, 30, 60, 120];

  const out = [];
  const now = Date.now();
  // 26 tests over the last ~4 weeks, gently improving from ~58 to ~92 WPM.
  for (let i = 0; i < 26; i++) {
    const base = 58 + i * 1.35 + (Math.random() * 8 - 4);
    const wpm = Math.round(base);
    const rawWpm = Math.round(wpm * (1.05 + Math.random() * 0.12));
    const accuracy = Math.round(92 + Math.random() * 7);
    const consistency = Math.round(70 + Math.random() * 25);
    const durationSec = durations[i % durations.length];
    const total = Math.round((rawWpm * 5 * durationSec) / 60);
    const incorrect = Math.round(total * (1 - accuracy / 100));
    out.push({
      id: "seed-" + i,
      mode: "timed",
      durationSec,
      wpm,
      rawWpm,
      accuracy,
      consistency,
      correctChars: total - incorrect,
      incorrectChars: incorrect,
      totalChars: total,
      switchId: switches[i % switches.length],
      layoutId: layouts[i % layouts.length],
      colorwayId: colorways[i % colorways.length],
      createdAt: new Date(now - (26 - i) * 32 * 3600 * 1000).toISOString(),
      wpmSeries: Array.from({ length: Math.min(durationSec, 60) }, (_, s) =>
        Math.round(wpm * (0.7 + 0.3 * Math.min(1, s / 8)) + (Math.random() * 6 - 3))
      ),
    });
  }
  // Newest first (matches how the app stores results).
  return out.reverse();
}
