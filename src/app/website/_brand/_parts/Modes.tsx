"use client";

import { useState, type CSSProperties } from "react";
import { MODES, hexOf, written } from "../_lib/colours.mjs";
import { copy } from "./Copy";
import { useLocal } from "../../_market/client";

type Mode = "light" | "dark";
const LIST = [
  { at: "10:00", what: "General admission", who: "Rahim Uddin, 4 guests", sum: "৳2,000" },
  { at: "14:00", what: "Heritage walking tour", who: "Shila Akter, 2 guests", sum: "৳2,400" },
  { at: "17:00", what: "Football, one hour", who: "Tanvir Rahman, 10 guests", sum: "৳1,500" },
];

/** The same screen in one of the two modes, coloured from the table below it and nothing else. */
function Screen({ mode }: { mode: Mode }) {
  const vars = Object.fromEntries(MODES.map((m) => [`--m-${m.name.toLowerCase().replace(" ", "-")}`, hexOf(m[mode])])) as CSSProperties;
  return (
    <div className="cf-bk-screen" style={vars} data-mode={mode}>
      <header>
        <div>
          <b>Today</b>
          <small>3 bookings, 16 guests</small>
        </div>
        <span>New booking</span>
      </header>
      <ul>
        {useLocal(LIST).map((b) => (
          <li key={b.at}>
            <time>{b.at}</time>
            <div>
              <b>{b.what}</b>
              <small>{b.who}</small>
            </div>
            <strong>{b.sum}</strong>
          </li>
        ))}
      </ul>
      <p>See all bookings</p>
    </div>
  );
}

export function Modes() {
  const [x, setX] = useState(50);
  return (
    <>
      <div className="cf-bk-split" style={{ "--x": `${x}%` } as CSSProperties}>
        <Screen mode="light" />
        <div aria-hidden className="cf-bk-split-dark">
          <Screen mode="dark" />
        </div>
        <i aria-hidden />
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="How much of the screen is light" aria-valuetext={`${x}% light, ${100 - x}% dark`} />
      </div>
      <table className="cf-bk-modes">
        <thead>
          <tr>
            <th scope="col">Used for</th>
            <th scope="col">Light</th>
            <th scope="col">Dark</th>
          </tr>
        </thead>
        <tbody>
          {MODES.map((m) => (
            <tr key={m.name}>
              <th scope="row">{m.name}</th>
              {(["light", "dark"] as const).map((k) => {
                const hex = written(hexOf(m[k]), "HEX");
                return (
                  <td key={k}>
                    <button type="button" onClick={() => copy(hex)} aria-label={`Copy ${m.name} in ${k}, ${hex}`}>
                      <i style={{ background: hex }} aria-hidden />
                      {hex}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
