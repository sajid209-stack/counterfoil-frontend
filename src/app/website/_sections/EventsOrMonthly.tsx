"use client";

import { useState } from "react";
import { Out, Slide, vars } from "../_try/kit";
import { money } from "../_market/market";

const tk = money.bd, MAX = 150000, FLAT = 2990, SHARE = 0.06;

/** Bangladesh only: 6% of ticket revenue against Starter's flat price, for a month's sales. */
export function EventsOrMonthly() {
  const [sales, setSales] = useState(30000);
  const share = sales * SHARE, even = FLAT / SHARE, top = MAX * SHARE;
  return (
    <div data-reveal className="cf-try">
      <div className="cf-try-stage">
        <ul className="cf-versus-bars">
          <li data-win={share <= FLAT || undefined}>
            <p>Events <b>{tk(share)}</b></p>
            <i style={vars({ "--p": share / top })} />
          </li>
          <li data-win={share > FLAT || undefined}>
            <p>Starter <b>{tk(FLAT)}</b></p>
            <i style={vars({ "--p": FLAT / top })} />
          </li>
        </ul>
        <Slide label="Ticket sales in a month" min={5000} max={MAX} step={1000} value={sales} text={tk(sales)} onChange={setSales} />
      </div>
      <div className="cf-try-side">
        <Out label="Costs less that month" value={share <= FLAT ? "Events" : "Starter"} note={`The two cost the same at about ${tk(Math.round(even / 1000) * 1000)} of tickets a month. Below that the 6% is less; above it the flat plan is.`} />
      </div>
    </div>
  );
}
