"use client";

import "../_styles/day.css";
import { useRef } from "react";
import { Banknote, CircleX, RotateCcw, ArrowRightLeft, LogIn } from "lucide-react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { AreaChart, type ChartPoint } from "@/components/ui/charts";
import { ActivityList, type ActivityItem } from "@/components/ui/ActivityList";
import { Section, Panel, Cell } from "../_components/quiet";
import { Frag, useLoop } from "../_components/frag";

/* v12 Day: sales over time (a dashboard card whose range cycles) and the live
   activity feed. Data is the demo's: the same 30-day series the v11 fragment
   used, and the one headline figure from the real dashboard capture. */

const MONTHS = ["Nov", "Dec"];
function salesPoints(): ChartPoint[] {
  const base = [14, 12, 15, 13, 16, 24, 27, 15, 13, 17, 14, 18, 26, 30, 16, 15, 18, 16, 19, 27, 29, 17, 14, 19, 17, 21, 28, 24, 18, 21];
  return base.map((v, k) => {
    const d = new Date(2026, 10, 11 + k);
    return { label: `${d.getDate()}`, title: `${d.getDate()} ${MONTHS[d.getMonth() - 10]}`, value: v * 1000 };
  });
}
const POINTS = salesPoints();
const taka = (v: number) => `৳${Math.round(v).toLocaleString("en-US")}`;
const takaAxis = (v: number) => `৳${v / 1000}k`;
const RANGES = [
  { value: "7", label: "7 days", n: 7 },
  { value: "14", label: "14 days", n: 14 },
  { value: "30", label: "30 days", n: 30 },
] as const;

export function SalesFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 3, [2800, 2800, 3400], { rest: 2 });
  const range = RANGES[i];
  const points = POINTS.slice(-range.n);
  return (
    <div ref={ref} className="cf-day-stagefill">
      <Frag label="Sales over time: an area chart with a total of ৳148,433.91 and a range of 7, 14 or 30 days" fade="bottom">
        <div className="p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-fg">Sales over time</p>
              <p className="mt-1 text-2xl font-semibold text-fg">৳148,433.91</p>
            </div>
            <SegmentedControl aria-label="Range" size="sm" options={RANGES.map(({ value, label }) => ({ value, label }))} value={range.value} onChange={() => {}} />
          </div>
          <div key={range.value} className="cf-day-draw">
            <AreaChart points={points} fmt={taka} fmtAxis={takaAxis} height={300} valueLabel="Sales" legend={false} grid="solid" />
          </div>
        </div>
      </Frag>
    </div>
  );
}

const ico = "shrink-0 text-muted";
const POOL: ActivityItem[] = [
  { id: "a", icon: <RotateCcw size={16} className={ico} />, title: "Refund asked", detail: "CF-2026-001074 · Ahsan Manzil Museum", time: "6 hr ago" },
  { id: "b", icon: <CircleX size={16} className="shrink-0" />, tone: "danger", title: "Ticket refused", detail: "CF-2026-001023-02 · Museum Group Desk", time: "13 hr ago" },
  { id: "c", icon: <Banknote size={16} className={ico} />, title: "Farhana Yasmin", detail: "Shift opened · Museum Group Desk · ৳10,000.00 float", time: "15 hr ago" },
  { id: "e", icon: <LogIn size={16} className={ico} />, title: "Farhana Yasmin", detail: "Signed in · Museum Group Desk", time: "15 hr ago" },
  { id: "f", icon: <RotateCcw size={16} className={ico} />, title: "Refund asked", detail: "CF-2026-001001", time: "1 d ago" },
  { id: "d", icon: <ArrowRightLeft size={16} className={ico} />, title: "Booking moved", detail: "CF-2026-001059", time: "1 d ago" },
];

function ActivityFragment() {
  const ref = useRef<HTMLDivElement>(null);
  const i = useLoop(ref, 4, [1500, 1900, 3600, 700], { rest: 2 });
  const shift = 2 - Math.min(i, 2);
  const items = POOL.slice(shift, shift + 5);
  return (
    <div ref={ref} className="cf-day-stagefill">
      <Frag label="Activity: refunds asked, tickets refused and shifts opened, as they happen" fade="bottom">
        <div className="cf-day-act p-4" data-fresh={i === 1 || i === 2 ? "" : undefined}>
          <ActivityList items={items} />
        </div>
      </Frag>
    </div>
  );
}

export function Day() {
  return (
    <Section id="day" title="See the whole day." tail="Sales, places and arrivals as they happen, for one venue or all of them.">
      <Panel cols={3}>
        <Cell span={2} title="Sales over time." body="By day, by booking and by channel, with the range one tap away." href="/dashboard">
          <SalesFragment />
        </Cell>
        <Cell title="Activity." body="Refunds asked, tickets refused and shifts opened, the moment they happen." href="/dashboard">
          <ActivityFragment />
        </Cell>
      </Panel>
    </Section>
  );
}
