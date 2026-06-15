import type { TestResult } from "../backend";

interface Props {
  results: TestResult[];
}

const DURATIONS = [15, 30, 60, 120];

/**
 * Educational progress visualisations, hand-drawn as SVG (no chart deps):
 *  - WPM over time with a 5-test rolling average to show the real trend
 *  - Accuracy over time
 *  - Average WPM by test duration (longer tests usually read lower)
 * Plus a plain-language improvement insight.
 */
export function HistoryCharts({ results }: Props) {
  // Oldest → newest for time-series.
  const series = [...results].reverse();
  const wpm = series.map((r) => r.wpm);
  const acc = series.map((r) => r.accuracy);
  const rolling = rollingAvg(wpm, 5);

  const insight = improvement(wpm);

  return (
    <div className="charts">
      {insight && <p className="chart-insight">{insight}</p>}

      <div className="chart-grid">
        <ChartCard title="WPM over time" subtitle="Each test, with a 5-test rolling average">
          <LineChart
            series={[
              { values: wpm, color: "var(--accent-2)", label: "WPM", dots: true },
              { values: rolling, color: "var(--accent)", label: "Avg(5)", width: 2.5 },
            ]}
            yLabel="WPM"
          />
        </ChartCard>

        <ChartCard title="Accuracy over time" subtitle="Higher and steadier is better">
          <LineChart
            series={[{ values: acc, color: "var(--accent-2)", label: "Accuracy", dots: true }]}
            yLabel="%"
            yMax={100}
          />
        </ChartCard>

        <ChartCard
          title="Average WPM by duration"
          subtitle="How your speed holds up over longer tests"
        >
          <BarChart results={results} />
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

interface Line {
  values: number[];
  color: string;
  label: string;
  dots?: boolean;
  width?: number;
}

function LineChart({
  series,
  yLabel,
  yMax,
}: {
  series: Line[];
  yLabel: string;
  yMax?: number;
}) {
  const W = 460;
  const H = 200;
  const padL = 38;
  const padB = 24;
  const padT = 12;
  const padR = 12;

  const all = series.flatMap((s) => s.values).filter((v) => Number.isFinite(v));
  if (all.length < 2) {
    return <p className="chart-empty">Run a few tests to see this chart.</p>;
  }
  const max = yMax ?? Math.max(...all) * 1.1;
  const min = yMax ? 0 : Math.min(...all) * 0.9;
  const n = Math.max(...series.map((s) => s.values.length));

  const x = (i: number) =>
    padL + (n > 1 ? (i / (n - 1)) * (W - padL - padR) : 0);
  const y = (v: number) =>
    H - padB - ((v - min) / (max - min || 1)) * (H - padT - padB);

  // Y gridlines (3).
  const ticks = [min, (min + max) / 2, max];

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line
            x1={padL}
            x2={W - padR}
            y1={y(t)}
            y2={y(t)}
            stroke="var(--panel-border)"
            strokeWidth={1}
          />
          <text x={4} y={y(t) + 4} className="chart-axis">
            {Math.round(t)}
          </text>
        </g>
      ))}
      <text x={4} y={padT} className="chart-axis">
        {yLabel}
      </text>

      {series.map((s, si) => {
        const pts = s.values
          .map((v, i) => (Number.isFinite(v) ? `${x(i)},${y(v)}` : null))
          .filter(Boolean)
          .join(" ");
        return (
          <g key={si}>
            <polyline
              points={pts}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width ?? 1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {s.dots &&
              s.values.map((v, i) =>
                Number.isFinite(v) ? (
                  <circle key={i} cx={x(i)} cy={y(v)} r={2.2} fill={s.color} />
                ) : null
              )}
          </g>
        );
      })}

      <text x={padL} y={H - 6} className="chart-axis">
        oldest
      </text>
      <text x={W - padR} y={H - 6} className="chart-axis" textAnchor="end">
        newest
      </text>
    </svg>
  );
}

function BarChart({ results }: { results: TestResult[] }) {
  const W = 460;
  const H = 200;
  const padL = 38;
  const padB = 28;
  const padT = 12;

  const avgByDur = DURATIONS.map((d) => {
    const rs = results.filter((r) => r.durationSec === d);
    const avg = rs.length
      ? Math.round(rs.reduce((s, r) => s + r.wpm, 0) / rs.length)
      : 0;
    return { d, avg, count: rs.length };
  });

  const max = Math.max(...avgByDur.map((b) => b.avg), 1) * 1.15;
  const innerW = W - padL - 12;
  const bw = innerW / DURATIONS.length;
  const y = (v: number) => H - padB - (v / max) * (H - padT - padB);

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img">
      <text x={4} y={padT} className="chart-axis">
        WPM
      </text>
      {avgByDur.map((b, i) => {
        const bx = padL + i * bw + bw * 0.18;
        const w = bw * 0.64;
        const top = b.avg ? y(b.avg) : H - padB;
        return (
          <g key={b.d}>
            <rect
              x={bx}
              y={top}
              width={w}
              height={Math.max(0, H - padB - top)}
              rx={6}
              fill="var(--accent)"
              opacity={b.count ? 0.9 : 0.25}
            />
            {b.avg > 0 && (
              <text x={bx + w / 2} y={top - 6} className="chart-axis" textAnchor="middle">
                {b.avg}
              </text>
            )}
            <text
              x={bx + w / 2}
              y={H - 8}
              className="chart-axis"
              textAnchor="middle"
            >
              {b.d}s
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function rollingAvg(values: number[], window: number): number[] {
  return values.map((_, i) => {
    const startIdx = Math.max(0, i - window + 1);
    const slice = values.slice(startIdx, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

function improvement(wpm: number[]): string | null {
  if (wpm.length < 6) return null;
  const half = Math.floor(wpm.length / 2);
  const first = avg(wpm.slice(0, half));
  const last = avg(wpm.slice(half));
  const delta = Math.round(last - first);
  if (delta > 1)
    return `📈 You're up ${delta} WPM from your early tests to your recent ones — keep it going.`;
  if (delta < -1)
    return `📉 Your recent average is ${Math.abs(delta)} WPM below your earlier tests. Try slowing down for accuracy, then rebuild speed.`;
  return `➖ Your speed has held steady (within ${Math.abs(delta)} WPM). Consistency is its own win.`;
}

function avg(a: number[]): number {
  return a.reduce((s, x) => s + x, 0) / a.length;
}
