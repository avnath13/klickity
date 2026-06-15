import type { KeyboardConfig } from "../types";
import { getSwitch } from "../data/switches";
import { getLayout } from "../data/layouts";
import { getColorway } from "../data/colorways";
import { useKeyboard } from "../hooks/useKeyboard";
import { Keyboard } from "./Keyboard";
import { ScaleToFit } from "./ScaleToFit";

interface Props {
  config: KeyboardConfig;
}

/** The sound simulator view: just the visual keyboard (config lives in the drawer). */
export function Simulator({ config }: Props) {
  const layout = getLayout(config.layoutId);
  const switchProfile = getSwitch(config.switchId);
  const colorway = getColorway(config.colorwayId);

  const { active, pressKey, releaseKey } = useKeyboard({ layout, switchProfile });

  return (
    <div className="sim">
      <div className="sim-kb">
        <ScaleToFit>
          <Keyboard
            layout={layout}
            active={active}
            colorway={colorway}
            onPress={pressKey}
            onRelease={releaseKey}
          />
        </ScaleToFit>
      </div>
      <p className="sim-hint">
        Click keys or type on your keyboard to hear the switches. Open{" "}
        <strong>Setup</strong> to change the switch, layout, or colorway.
      </p>
    </div>
  );
}
