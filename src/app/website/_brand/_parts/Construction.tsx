"use client";

import { useState } from "react";
import { Art, shape, type Kind } from "./Art";
import { Pick } from "./Pick";

const WHICH = [{ id: "logo", name: "Counterfoil" }, { id: "go", name: "Counterfoil Go" }, { id: "mark", name: "Mark" }] as const;
/* Owner to confirm: the smallest sizes are ours, not yet a rule of the company. The website's own menu uses 20. */
const LEAST = [
  { kind: "logo", name: "Logo", px: 20, mm: 6 },
  { kind: "mark", name: "Mark", px: 16, mm: 5 },
] as const;

export function Construction() {
  const [which, setWhich] = useState<(typeof WHICH)[number]["id"]>("logo");
  const [size, setSize] = useState(32);
  const [w, h, body] = shape(which as Kind);
  const t = h / 3, pad = t + 6;
  return (
    <div className="cf-bk-build">
      <div className="cf-bk-ground cf-bk-space" data-ground="light">
        <svg key={which} viewBox={`${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}`} style={{ maxWidth: which === "mark" ? 300 : 860 }} role="img" aria-label="Clear space: a third of the height of the mark on every side">
          <g className="cf-bk-clear">
            <path fillRule="evenodd" d={`M${-t} ${-t}h${w + 2 * t}v${h + 2 * t}h${-(w + 2 * t)}zM0 0v${h}h${w}v${-h}z`} />
            {[[-t, -t], [w, -t], [-t, h], [w, h]].map(([x, y]) => (
              <rect key={`${x} ${y}`} x={x} y={y} width={t} height={t} />
            ))}
          </g>
          <g fill="#000" dangerouslySetInnerHTML={{ __html: body }} />
          <g className="cf-bk-thirds">
            {[0, 1, 2, 3].map((i) => (
              <path key={i} pathLength={1} d={`M${-t} ${i * t}H${w + t}`} />
            ))}
          </g>
        </svg>
      </div>
      <div className="cf-bk-build-say">
        <Pick label="Which logo" options={WHICH} value={which} onPick={setWhich} />
        <p>The torn edge has three notches, evenly spaced. The step from one to the next, a third of the mark, is the space to leave free on every side.</p>
      </div>

      <div className="cf-bk-ground cf-bk-least" data-ground="light">
        {LEAST.map((l) => {
          const ok = size >= l.px;
          return (
            <div key={l.kind} data-ok={ok ? "" : undefined}>
              <span style={{ height: size }}>
                <Art kind={l.kind} label={l.name} />
              </span>
              <p>
                <b>{l.name}</b> {ok ? "clear at this size" : `too small, use ${l.px} px or more`}
              </p>
            </div>
          );
        })}
      </div>
      <div className="cf-bk-build-say">
        <label className="cf-bk-range">
          <span>
            Height <output>{size} px</output>
          </span>
          <input type="range" min={8} max={72} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </label>
        <p>
          Drag to see where it stops working. On screen the logo is never under {LEAST[0].px} px high, nor the mark under {LEAST[1].px} px. In print, {LEAST[0].mm} mm and {LEAST[1].mm} mm.
        </p>
      </div>
    </div>
  );
}
