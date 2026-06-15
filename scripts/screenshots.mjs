// Capture README screenshots with Playwright, seeded with dummy history so the
// charts look full and the typist hits the real on-screen words (high accuracy).
//
//   npm run dev                            # one terminal
//   npm i -D playwright                    # one-time (not a bundled dependency)
//   npx playwright install chromium        # one-time
//   npm run shots                          # another terminal -> docs/screenshots/*.png
//
// Override the target with BASE_URL=... if not on http://localhost:5173.

import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { dummyResults } from "./seed-dummy-history.js";

const BASE = process.env.BASE_URL || "http://localhost:5173";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../docs/screenshots");
mkdirSync(OUT, { recursive: true });

const seed = JSON.stringify(dummyResults());
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1500, height: 950 },
  deviceScaleFactor: 2,
});
await ctx.addInitScript((results) => {
  localStorage.setItem("klickity:results", results);
  localStorage.setItem("klickity:theme", "dark");
}, seed);

const page = await ctx.newPage();
const tab = (n) => page.getByRole("button", { name: n, exact: true }).click();
const parkMouse = () => page.mouse.move(20, 20);
const readTarget = () =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll(".tt-prompt .ch"))
      .map((e) => e.textContent)
      .join("")
  );
async function typeReal(seconds, wpm) {
  const target = await readTarget();
  const delay = Math.round(12000 / wpm);
  const maxChars = Math.min(target.length, Math.ceil((seconds * 1000) / delay) + 5);
  await page.keyboard.type(target.slice(0, maxChars), { delay });
}

try {
  // Hero (idle).
  await page.goto(BASE, { waitUntil: "networkidle" });
  await parkMouse();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/hero.png` });

  // Typing in progress.
  await typeReal(3, 95);
  await parkMouse();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/typing.png` });

  // Simulator.
  await tab("Simulator");
  await parkMouse();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/simulator.png` });

  // History (seeded charts).
  await tab("History");
  await parkMouse();
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${OUT}/history.png` });

  // Results — short real test for believable numbers.
  await page.reload({ waitUntil: "networkidle" });
  await tab("15s").catch(() => {});
  await page.waitForTimeout(250);
  await typeReal(14, 92);
  await parkMouse();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/results.png` });

  console.log("Saved 5 screenshots to docs/screenshots/");
} finally {
  await browser.close();
}
