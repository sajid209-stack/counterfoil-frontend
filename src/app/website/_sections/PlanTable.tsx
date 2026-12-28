"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Container, LinkButton } from "../_components/ui";
import { useMarket } from "../_market/client";
import { money } from "../_market/market";
import { PLANS, TERMS } from "../_content/plans";
import type { Cell, Group } from "../_content/pricing";

const show = (c: Cell): ReactNode =>
  typeof c === "string" ? (
    c
  ) : c ? (
    <>
      <Check aria-hidden size={18} />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <i aria-hidden />
      <span className="sr-only">Not included</span>
    </>
  );

/** The pricing page's whole price list as one sheet. Its head, with each plan's price, stays in view while the lines pass under it.
 *  On a phone one plan is read at a time. */
export function PlanTable({ groups, extra, note }: { groups: Group[]; extra?: { name: string; price: string; what: string }; note: string }) {
  const market = useMarket(), say = money[market], plans = PLANS[market], per = TERMS[market].per;
  const [yearly, setYearly] = useState(false);
  const [one, setOne] = useState(1);
  const cols = [
    ...plans.map((p) => ({ name: p.name, who: p.who, price: p.monthly ? say(yearly ? p.yearly : p.monthly) : "Free", what: p.monthly ? (yearly ? per.yearly : per.monthly) : "for as long as you like" })),
    ...(extra ? [{ name: extra.name, who: "For event organisers", price: extra.price, what: extra.what }] : []),
  ];
  return (
    <section aria-label="Every plan, line by line" className="cf-sheet" data-one={one}>
      <Container>
        <div className="cf-sheet-top">
          <div className="cf-v2-kinds" role="group" aria-label="Pay by">
            <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
            <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly</button>
          </div>
          <div className="cf-v2-kinds cf-sheet-pick" role="group" aria-label="Plan">
            {cols.map((c, i) => (
              <button key={c.name} type="button" aria-pressed={one === i} onClick={() => setOne(i)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">What you get</span>
              </th>
              {cols.map((c, i) => (
                <th key={c.name} scope="col" data-col={i === one || undefined}>
                  <span>{c.name}</span>
                  <b>{c.price}</b>
                  <small>{c.what}</small>
                  <LinkButton href="/sign-up" size="sm" variant={i === 1 ? "primary" : "ghost"}>
                    {market === "us" || c.price === "Free" ? "Start free" : `Start on ${c.name}`}
                  </LinkButton>
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.title}>
              <tr className="cf-sheet-group">
                <th scope="colgroup" colSpan={cols.length + 1}>{g.title}</th>
              </tr>
              {g.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} data-col={i === one || undefined}>{show(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
        <p className="cf-in-fine">{note}</p>
      </Container>
    </section>
  );
}
