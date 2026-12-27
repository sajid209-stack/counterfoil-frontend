"use client";

import { useId, useState } from "react";
import { RollingNumber } from "../_components/motion";
import { CARD_FIXED, CARD_RATES } from "../_content/plans";
import { money } from "../_market/market";

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const WHERE = [["online", "Online"], ["counter", "In person"]] as const;

/** United States only: one card sale, what processing it costs, and what reaches the venue's bank. */
export function Payout() {
  const id = useId();
  const [plan, setPlan] = useState(1);
  const [where, setWhere] = useState<"online" | "counter">("online");
  const [sale, setSale] = useState(120);
  const rate = CARD_RATES[plan][where];
  const cost = Math.round((sale * rate) / 100 * 100 + CARD_FIXED * 100) / 100;

  return (
    <div data-reveal className="cf-in-pay">
      <div className="cf-in-pay-set">
        <div>
          <label htmlFor={id}>A guest pays</label>
          <output htmlFor={id}>{money.us(sale)}</output>
          <input id={id} type="range" min={10} max={500} step={5} value={sale} aria-valuetext={money.us(sale)} onChange={(e) => setSale(Number(e.target.value))} style={{ ["--p" as string]: (sale - 10) / 490 }} />
        </div>
        <fieldset>
          <legend>Where</legend>
          <div className="cf-v2-kinds">
            {WHERE.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={where === k} onClick={() => setWhere(k)}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Your plan</legend>
          <div className="cf-v2-kinds">
            {CARD_RATES.map((r, i) => (
              <button key={r.plan} type="button" aria-pressed={plan === i} onClick={() => setPlan(i)}>
                {r.plan}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="cf-in-pay-out" aria-live="polite">
        <p>Lands in your bank</p>
        <strong>
          <RollingNumber value={usd(sale - cost)} />
        </strong>
        <div aria-hidden className="cf-in-pay-bar">
          <i style={{ transform: `scaleX(${(sale - cost) / sale})` }} />
        </div>
        <dl>
          <div>
            <dt>The sale</dt>
            <dd>{usd(sale)}</dd>
          </div>
          <div>
            <dt>
              Card processing, {rate.toFixed(1)}% + 30¢
            </dt>
            <dd>−{usd(cost)}</dd>
          </div>
          <div>
            <dt>Per-booking surcharge</dt>
            <dd>$0.00</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
