import { backend, useResults } from "../backend";
import { getSwitch } from "../data/switches";
import { getLayout } from "../data/layouts";
import { HistoryCharts } from "./HistoryCharts";

export function History() {
  const results = useResults();

  const resetHistory = () => {
    if (
      window.confirm(
        "Clear all saved typing history? This can't be undone."
      )
    ) {
      backend.clearResults();
    }
  };

  if (results.length === 0) {
    return (
      <section className="panel">
        <h2>History</h2>
        <p className="muted">
          No tests yet. Head to the Typing Test tab and start typing — your
          results are saved here automatically.
        </p>
      </section>
    );
  }

  const best = Math.max(...results.map((r) => r.wpm));
  const avg = Math.round(results.reduce((s, r) => s + r.wpm, 0) / results.length);
  const avgAcc = Math.round(
    results.reduce((s, r) => s + r.accuracy, 0) / results.length
  );
  const avgCons = Math.round(
    results.reduce((s, r) => s + (r.consistency ?? 0), 0) / results.length
  );

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>History</h2>
        <button type="button" className="btn" onClick={resetHistory}>
          Reset history
        </button>
      </div>

      <div className="summary">
        <Stat label="Best WPM" value={String(best)} />
        <Stat label="Avg WPM" value={String(avg)} />
        <Stat label="Avg accuracy" value={`${avgAcc}%`} />
        <Stat label="Avg consistency" value={`${avgCons}%`} />
        <Stat label="Tests" value={String(results.length)} />
      </div>

      <HistoryCharts results={results} />

      <h3 className="table-title">Recent tests</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>WPM</th>
            <th>Acc</th>
            <th>Dur</th>
            <th>Switch</th>
            <th>Layout</th>
          </tr>
        </thead>
        <tbody>
          {results.slice(0, 50).map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.createdAt).toLocaleDateString()}</td>
              <td>{r.wpm}</td>
              <td>{r.accuracy}%</td>
              <td>{r.durationSec}s</td>
              <td>{getSwitch(r.switchId).name}</td>
              <td>{getLayout(r.layoutId).name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
