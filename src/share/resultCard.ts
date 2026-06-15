import type { SharedResult } from "./result";

interface CardLabels {
  switchName: string;
  layoutName: string;
  colorwayName: string;
}

/**
 * Render a finished result to a vibrant shareable PNG card (1200×630) and
 * trigger download. Drawn on a canvas — no dependencies.
 */
export function downloadResultCard(result: SharedResult, labels: CardLabels): void {
  const W = 1200;
  const H = 630;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.textBaseline = "alphabetic";

  // --- Background: dark base + vibrant aurora blooms ---
  ctx.fillStyle = "#0a0b14";
  ctx.fillRect(0, 0, W, H);

  const bloom = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  bloom(W - 120, -40, 560, "rgba(129,140,248,0.55)"); // periwinkle, top-right
  bloom(60, H + 80, 520, "rgba(111,196,221,0.42)"); // cyan, bottom-left
  bloom(W * 0.5, H * 0.5, 460, "rgba(160,139,224,0.30)"); // violet, center

  // Gradient helper for accent text.
  const accentGrad = () => {
    const g = ctx.createLinearGradient(72, 0, 620, 0);
    g.addColorStop(0, "#7fd6ec");
    g.addColorStop(0.55, "#8b96ff");
    g.addColorStop(1, "#b39bf0");
    return g;
  };

  // Top accent bar.
  ctx.fillStyle = accentGrad();
  ctx.fillRect(0, 0, W, 8);

  const M = 72; // left margin

  // Brand.
  ctx.fillStyle = "#aeb3c7";
  ctx.font = "600 30px Poppins, ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("Klickity · typing test", M, 92);

  // --- Big WPM with label safely to the right ---
  const wpmText = String(result.wpm);
  ctx.font = "800 168px Poppins, ui-sans-serif, system-ui, sans-serif";
  const wpmBaseline = 290;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(wpmText, M, wpmBaseline);
  const wpmWidth = ctx.measureText(wpmText).width;

  ctx.fillStyle = accentGrad();
  ctx.font = "800 54px Poppins, ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("WPM", M + wpmWidth + 28, wpmBaseline - 8);

  // --- Stat row, evenly spaced ---
  const stat = (label: string, value: string, x: number) => {
    const y = 432;
    ctx.fillStyle = "#eef0f8";
    ctx.font = "700 50px Poppins, ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(value, x, y);
    ctx.fillStyle = "#9398ad";
    ctx.font = "500 25px Poppins, ui-sans-serif, system-ui, sans-serif";
    ctx.fillText(label, x, y + 38);
  };
  const cols = [M, 360, 640, 920];
  stat("Accuracy", `${result.accuracy}%`, cols[0]);
  stat("Consistency", `${result.consistency}%`, cols[1]);
  stat("Raw", String(result.rawWpm), cols[2]);
  stat("Duration", `${result.durationSec}s`, cols[3]);

  // Divider.
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(M, 512);
  ctx.lineTo(W - M, 512);
  ctx.stroke();

  // Setup line.
  ctx.fillStyle = "#aeb3c7";
  ctx.font = "500 28px Poppins, ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(
    `${labels.switchName}   ·   ${labels.layoutName}   ·   ${labels.colorwayName}`,
    M,
    566
  );

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `klickity-${result.wpm}wpm-${result.durationSec}s.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, "image/png");
}
