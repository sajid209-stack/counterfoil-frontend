"use client";

import "../_styles/gate.css";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Banknote, CalendarPlus, CreditCard, ScanLine, Ticket, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { StatusPill } from "@/components/ui/StatusPill";
import { TicketCard } from "@/components/ui/TicketCard";
import { Qr } from "@/components/ui/Qr";
import { Panel, Section, ArrowGlyph } from "../_components/quiet";
import { Frag, useLoop } from "../_components/frag";

/* v12 Gate: Book · Pay · Ticket · Check in · Close the day as a row of nodes.
   From the last three, branch lines run down a rail into the panel's three
   cells. A short light travels the lines to the active step; the active step
   advances while the section is on screen, and a click picks one and stops it. */

type Step = { id: string; label: string; Icon: LucideIcon };
const STEPS: Step[] = [
  { id: "book", label: "Book", Icon: CalendarPlus },
  { id: "pay", label: "Pay", Icon: CreditCard },
  { id: "ticket", label: "Ticket", Icon: Ticket },
  { id: "checkin", label: "Check in", Icon: ScanLine },
  { id: "close", label: "Close the day", Icon: Banknote },
];
/** Step index → cell index (Book and Pay have no cell here). */
const CELL_OF = [-1, -1, 0, 1, 2];

/* ── fragments (copied from Features / Flow) ─────────────────────────────── */

const TICKET = {
  business: "Lalbagh Heritage Attractions",
  productName: "General Admission",
  tierName: "Adult",
  fields: [
    { label: "Date", value: "Wed 9 Dec" },
    { label: "Where", value: "Ahsan Manzil Museum" },
  ],
  code: "CF-2026-867839-01",
  gateHint: "Present at the gate · scan to check in",
  referenceLabel: "Reservation reference",
};

export function TicketFragment() {
  return (
    <div className="cf-g-pad">
      <Frag label="A QR ticket for General Admission, Adult, ready to share" bare fade="bottom" className="cf-g-fill">
        <div className="cf-g-ticket-wrap">
          <div className="cf-g-ticket">
            <TicketCard data={TICKET} className="mx-auto" />
          </div>
        </div>
      </Frag>
    </div>
  );
}

export function CheckinFragment() {
  const ref = useRef<HTMLDivElement>(null);
  // scan, let in, scan, refused
  const i = useLoop(ref, 4, [1300, 2200, 1300, 2400]);
  const scanning = i % 2 === 0;
  const ok = i === 1;
  return (
    <div ref={ref} className="cf-g-pad">
      <Frag label="Scanning at the gate: a first ticket is let in, a used one is refused" fade="bottom" className="cf-g-fill">
        <div className="flex flex-col items-center gap-4 p-5">
          <div className="relative overflow-hidden rounded-md bg-white p-2">
            <Qr value={i < 2 ? "CF-2026-867839-01" : "CF-2026-867839-02"} size={92} />
            {scanning && <span key={i} className="cf-g-scanline" />}
          </div>
          <div
            className={cn(
              "w-full rounded-lg border px-4 py-3 transition-opacity duration-300",
              scanning ? "border-line bg-subtle opacity-40" : ok ? "border-success-line bg-success-wash" : "border-danger-line bg-danger-wash",
            )}
          >
            {scanning ? (
              <>
                <p className="text-2xl font-semibold text-muted">Scanning…</p>
                <p className="text-sm text-muted">Hold the ticket to the camera</p>
              </>
            ) : ok ? (
              <>
                <p className="text-2xl font-semibold text-success">Let in</p>
                <p className="text-sm text-fg">General Admission · Adult</p>
                <p className="text-sm text-muted">1 of 2 checked in</p>
              </>
            ) : (
              <>
                <p className="text-2xl font-semibold text-danger">Already used</p>
                <p className="text-sm text-fg">CF-2026-867839-02</p>
                <p className="text-sm text-muted">Checked in 10:42</p>
              </>
            )}
          </div>
        </div>
      </Frag>
    </div>
  );
}

const CASHUP = [
  { label: "Float", value: "৳10,000.00" },
  { label: "Cash taken", value: "৳4,600.00" },
  { label: "Expected in drawer", value: "৳14,600.00" },
  { label: "Counted", value: "৳14,600.00" },
];

function CloseFragment() {
  return (
    <div className="cf-g-pad">
      <Frag label="Cash-up for Museum Group Desk, Farhana Yasmin: float 10,000 taka, cash taken 4,600 taka, expected and counted 14,600 taka, balanced" fade="bottom" className="cf-g-fill">
        <div className="p-4">
          <div className="px-1 pb-3">
            <p className="text-sm font-semibold text-fg">Museum Group Desk · Farhana Yasmin</p>
          </div>
          <div className="rounded-card border border-line bg-card px-4 py-2">
            {CASHUP.map((r, i) => (
              <div key={r.label} className={cn("flex items-center justify-between gap-3 py-2 text-sm", i > 0 && "border-t border-line")}>
                <span className={cn("text-muted", i === 2 && "font-medium text-fg")}>{r.label}</span>
                <span className="flex items-center gap-2 font-medium text-fg">
                  {r.value}
                  {i === 3 && <StatusPill tone="success">Balanced</StatusPill>}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Frag>
    </div>
  );
}

/* ── cell: the kit's Cell, with a data-active hook ───────────────────────── */

function spot(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function GateCell({ title, body, href, active, children }: { title: string; body: string; href: string; active: boolean; children: ReactNode }) {
  return (
    <div onPointerMove={spot} data-active={active || undefined} className="cf-q-cell group/cell">
      <div className="cf-q-stage cf-q-stage-default">{children}</div>
      <div className="cf-q-caption">
        <p>
          <strong>{title}</strong> {body}
        </p>
        <Link href={href} aria-label={`${title.replace(/\.$/, "")}: open the live demo`} className="cf-q-go">
          <ArrowGlyph />
        </Link>
      </div>
    </div>
  );
}

/* ── branch lines ────────────────────────────────────────────────────────── */

const RAIL_Y = 28;
const BRANCH_H = 64;
/** Branch from node n (centre fraction) down to the rail, along it, down to cell c. */
const BRANCHES = [
  { node: 0.5, cell: 1 / 6 },
  { node: 0.7, cell: 3 / 6 },
  { node: 0.9, cell: 5 / 6 },
];

function useWidth<T extends Element>(ref: React.RefObject<T | null>) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function Branches({ active, runKey }: { active: number; runKey: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const d = (b: (typeof BRANCHES)[number]) => `M${b.node * w} 0V${RAIL_Y}H${b.cell * w}V${BRANCH_H}`;
  return (
    <div ref={ref} aria-hidden className="cf-g-branch">
      {w > 0 && (
        <svg width={w} height={BRANCH_H} viewBox={`0 0 ${w} ${BRANCH_H}`} fill="none">
          {BRANCHES.map((b, k) => (
            <path key={k} d={d(b)} className="cf-g-track" strokeLinejoin="round" />
          ))}
          {active >= 2 && <path key={runKey} d={d(BRANCHES[active - 2])} pathLength={100} className="cf-g-light cf-g-light-branch" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      )}
    </div>
  );
}

/* ── the section ─────────────────────────────────────────────────────────── */

export function Gate() {
  const ref = useRef<HTMLDivElement>(null);
  // Reduced motion rests on the last step ("Close the day") and never advances.
  const auto = useLoop(ref, STEPS.length, 2800, { rest: STEPS.length - 1 });
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? auto;
  const runKey = `${active}-${picked ?? "a"}`;
  const cellActive = (c: number) => CELL_OF[active] === c;

  return (
    <Section id="gate" title="From booking to the gate." tail="Every sale takes the same five steps, whoever makes it.">
      <div ref={ref} className="cf-gate">
        <ol className="cf-g-row" aria-label="The five steps of a sale">
          {STEPS.map((s, i) => (
            <li key={s.id} className="cf-g-li">
              <button type="button" aria-pressed={active === i} data-on={active === i || undefined} onClick={() => setPicked(i)} className="cf-g-node">
                <s.Icon size={16} strokeWidth={1.5} aria-hidden />
                <span>{s.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <svg aria-hidden className="cf-g-conn" width="36" height="10" viewBox="0 0 36 10" fill="none">
                  <path d="M2 5H32" className="cf-g-track" />
                  <path d="M28.5 1.5 33 5l-4.5 3.5" className="cf-g-track cf-g-head" strokeLinecap="round" strokeLinejoin="round" />
                  {active === i + 1 && <path key={runKey} d="M2 5H32" pathLength={100} className="cf-g-light cf-g-light-conn" strokeLinecap="round" />}
                </svg>
              )}
            </li>
          ))}
        </ol>

        <Branches active={active} runKey={runKey} />

        <div className="cf-g-panelwrap">
          <Panel cols={3}>
            <GateCell title="The ticket." body="A real QR on paper, phone or SMS; a family ticket admits four." href="/orders" active={cellActive(0)}>
              <TicketFragment />
            </GateCell>
            <GateCell title="At the gate." body="Scan to let them in. A second scan is refused, with the reason." href="/scan" active={cellActive(1)}>
              <CheckinFragment />
            </GateCell>
            <GateCell title="Close the day." body="Count the drawer; Counterfoil already knows what it should hold." href="/dashboard" active={cellActive(2)}>
              <CloseFragment />
            </GateCell>
          </Panel>
        </div>
      </div>
    </Section>
  );
}
