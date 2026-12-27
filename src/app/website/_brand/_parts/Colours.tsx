"use client";

import { Say, useSay } from "../../_market/client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { PALETTE, SCALES, STEPS, contrast, textOn, written } from "../_lib/colours.mjs";
import { copy } from "./Copy";
import { Pick } from "./Pick";

type As = "HEX" | "RGB" | "HSL";
const FORMATS = (["HEX", "RGB", "HSL"] as const).map((id) => ({ id, name: id }));
const Format = createContext<[As, (a: As) => void]>(["HEX", () => {}]);

/** The palette and the scales are written the same way: pick a format in one and the other follows. */
export function Formats({ children }: { children: ReactNode }) {
  return <Format.Provider value={useState<As>("HEX")}>{children}</Format.Provider>;
}

function FormatPick() {
  const [as, set] = useContext(Format);
  return <Pick label={useSay()("Colour format")} options={FORMATS} value={as} onPick={set} />;
}

export function Palette() {
  const [as] = useContext(Format);
  return (
    <>
      <div className="cf-bk-bar">
        <FormatPick />
        <p>
          <Say>Click a colour to copy it.</Say>
        </p>
      </div>
      <div className="cf-bk-palette">
        {PALETTE.map((c) => (
          <button key={c.name} type="button" onClick={() => copy(written(c.hex, as))} style={{ background: c.hex, color: c.on }} aria-label={`Copy ${c.name}, ${written(c.hex, as)}`}>
            <b>{c.name}</b>
            <span>{written(c.hex, as)}</span>
          </button>
        ))}
      </div>
      <dl className="cf-bk-uses">
        {PALETTE.map((c) => (
          <div key={c.name}>
            <dt>{c.name}</dt>
            <dd>
              <Say>{c.use}</Say>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const ratio = (a: string, b: string) => `${contrast(a, b).toFixed(1)}:1`;

export function Scales() {
  const [as] = useContext(Format);
  const [at, setAt] = useState<[number, number]>([0, 5]);
  const s = SCALES[at[0]], hex = s.hex[at[1]];
  return (
    <>
      <div className="cf-bk-bar">
        <FormatPick />
        <p className="cf-bk-read">
          <i style={{ background: hex }} aria-hidden />
          <b>
            {s.name} {STEPS[at[1]]}
          </b>
          <span>{written(hex, as)}</span>
          <span>White text {ratio("#ffffff", hex)}</span>
          <span>{s.id === "brand" && STEPS[at[1]] >= 500 ? "Never black text" : `Ink text ${ratio("#141413", hex)}`}</span>
        </p>
      </div>
      <div className="cf-bk-scales">
        {SCALES.map((scale, r) => (
          <div key={scale.id} role="group" aria-label={scale.name}>
            <p>
              <b>{scale.name}</b> {scale.use}
            </p>
            <div>
              {scale.hex.map((h, c) => (
                <button
                  key={h}
                  type="button"
                  data-on={at[0] === r && at[1] === c ? "" : undefined}
                  style={{ background: h, color: textOn(scale.id, STEPS[c], h) }}
                  aria-label={`Copy ${scale.name} ${STEPS[c]}, ${written(h, as)}`}
                  onPointerEnter={() => setAt([r, c])}
                  onFocus={() => setAt([r, c])}
                  onClick={() => {
                    setAt([r, c]);
                    copy(written(h, as));
                  }}
                >
                  {STEPS[c]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
