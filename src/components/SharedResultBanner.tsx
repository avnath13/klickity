import type { SharedResult } from "../share/result";
import { getSwitch } from "../data/switches";
import { getLayout } from "../data/layouts";
import { getColorway } from "../data/colorways";

interface Props {
  result: SharedResult;
  onTrySetup: () => void;
  onDismiss: () => void;
}

/** Shown when the app is opened via a shared result link (?r=...). */
export function SharedResultBanner({ result, onTrySetup, onDismiss }: Props) {
  const setup = `${getSwitch(result.switchId).name} · ${getLayout(result.layoutId).name} · ${getColorway(result.colorwayId).name}`;

  return (
    <div className="shared-banner">
      <div className="shared-banner-main">
        <span className="shared-banner-label">Shared result</span>
        <span className="shared-banner-stats">
          <strong>{result.wpm}</strong> WPM · {result.accuracy}% acc ·{" "}
          {result.consistency}% consistency · {result.durationSec}s
        </span>
        <span className="shared-banner-setup">{setup}</span>
      </div>
      <div className="shared-banner-actions">
        <button type="button" className="btn btn-primary" onClick={onTrySetup}>
          Try this setup
        </button>
        <button type="button" className="btn" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
