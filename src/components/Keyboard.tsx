import type { CSSProperties } from "react";
import type { LayoutDef } from "../types";
import type { Colorway } from "../data/colorways";
import { Key, UNIT, GAP } from "./Key";
import { lighten, darken } from "../utils/color";

interface Props {
  layout: LayoutDef;
  active: Set<string>;
  colorway: Colorway;
  onPress: (id: string) => void;
  onRelease: (id: string) => void;
}

export function Keyboard({ layout, active, colorway, onPress, onRelease }: Props) {
  const caseStyle = {
    "--case-top": lighten(colorway.case, 0.14),
    "--case-bottom": darken(colorway.case, 0.18),
    "--case-edge": darken(colorway.case, 0.35),
    "--plate": colorway.plate,
  } as CSSProperties;

  return (
    // key={layout.id} forces a clean remount when the layout changes.
    <div className="kb-case" style={caseStyle} key={layout.id}>
      <div className="kb-plate">
        {layout.rows.map((row, i) => (
          <div
            className="kb-row"
            key={i}
            style={{ marginLeft: (row.offset ?? 0) * (UNIT + GAP) }}
          >
            {row.keys.map((key) => (
              <Key
                key={key.id}
                keyDef={key}
                active={active.has(key.id)}
                colorway={colorway}
                onPress={onPress}
                onRelease={onRelease}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
