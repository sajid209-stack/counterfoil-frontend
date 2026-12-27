"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart3, CalendarDays, Check, LayoutDashboard, Package, Receipt, Users, Wallet, type LucideIcon } from "lucide-react";
import { useMarket, useSay } from "../_market/client";
import { reduced } from "./useScrollRaf";

const NAV: [string, LucideIcon][] = [["Dashboard", LayoutDashboard], ["Calendar", CalendarDays], ["Orders", Receipt], ["Customers", Users], ["Catalog", Package], ["Analytics", BarChart3], ["Finances", Wallet]];
const ENTRIES = ["General Admission · Adult", "Planetarium Show · Adult", "Heritage Walking Tour · Adult", "General Admission · Child"];
const FIRST = 7;
const SOLD = 34;

/** The last 30 days, in thousands of taka. */
const DAYS = [14, 12, 15, 13, 16, 24, 27, 15, 13, 17, 14, 18, 26, 30, 16, 15, 18, 16, 19, 27, 29, 17, 14, 19, 17, 21, 28, 24, 18, 21];
/** The totals on each demo venue's own dashboard. */
const TOTALS = { bd: { sales: "৳148,433.91", open: 16 }, us: { sales: "$8,523.50", open: 25 } };
const W = 600, H = 150;
const top = Math.max(...DAYS);
const dots = DAYS.map((v, i) => [(i / (DAYS.length - 1)) * W, H - 6 - (v / top) * (H - 16)]);
const line = dots.map(([x, y], i) => (i ? `C${((dots[i - 1][0] + x) / 2).toFixed(1)} ${dots[i - 1][1].toFixed(1)} ${((dots[i - 1][0] + x) / 2).toFixed(1)} ${y.toFixed(1)} ` : "M") + `${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** The office and the gate, drawn rather than filmed so the crowd can show faintly through them. Same demo venue and
 *  figures as the app; each guest let in on the phone is counted on the dashboard. */
export function Scene() {
  const say = useSay();
  const totals = TOTALS[useMarket()];
  const root = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced()) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => {
        setN((v) => (v + 1) % (SOLD - FIRST + 1));
        dispatchEvent(new Event("cf-guest"));
      }, 3600);
    });
    if (root.current) io.observe(root.current);
    return () => { io.disconnect(); clearInterval(timer); };
  }, []);
  const arrived = FIRST + n;

  return (
    <div ref={root} role="img" aria-label="Counterfoil at work: a phone at the gate lets a guest in, and the dashboard behind it counts them as arrived" className="cf-v2-glassy">
      <div className="cf-v2-win" aria-hidden>
        <div className="cf-v2-win-in">
          <aside>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-counterfoil-dark.png" alt="" />
            {NAV.map(([label, Icon], i) => (
              <span key={label} data-on={i === 0 ? "" : undefined}>
                <Icon strokeWidth={1.7} />
                {label}
              </span>
            ))}
          </aside>
          <div className="cf-v2-win-main">
            <header>
              <b>{say("Lalbagh Heritage Attractions")}</b>
              <small>{say("Sun 13 Dec")}</small>
            </header>
            <div className="cf-v2-win-row">
              <div>
                <small>Places sold</small>
                <strong>{SOLD}</strong>
                <small>of 789</small>
              </div>
              <div>
                <small>Arrived</small>
                <strong key={arrived} className="cf-v2-bump">{arrived}</strong>
                <small>of {SOLD}</small>
                <i style={{ transform: `scaleX(${arrived / SOLD})` }} />
              </div>
              <div>
                <small>Hours still open</small>
                <strong>{totals.open}</strong>
                <small>today</small>
              </div>
            </div>
            <div className="cf-v2-win-chart">
              <small>Sales, last 30 days</small>
              <strong>{totals.sales}</strong>
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                {[0.25, 0.5, 0.75, 1].map((y) => <path key={y} d={`M0 ${H * y - 1}H${W}`} stroke="rgb(255 255 255 / 0.09)" vectorEffect="non-scaling-stroke" />)}
                <path d={line} pathLength={1} className="cf-v2-draw" fill="none" stroke="#ff6a26" strokeWidth={2.2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="cf-v2-gate" aria-hidden>
        <div className="cf-v2-gate-in">
          <span className="cf-v2-gate-island" />
          <div key={arrived} className="cf-v2-gate-ok">
            <span>
              <Check strokeWidth={2.6} />
            </span>
            <strong>Let in</strong>
            <p>{ENTRIES[n % ENTRIES.length]}</p>
          </div>
          <small>
            Guest {arrived} of {SOLD}
          </small>
        </div>
      </div>
    </div>
  );
}
