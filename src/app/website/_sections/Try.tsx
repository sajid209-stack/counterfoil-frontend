"use client";

import "../_styles/try.css";
import { useState } from "react";
import { Banknote, Check, CreditCard, Minus, Plus, QrCode, ScanLine, Smartphone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Qr } from "@/components/ui";
import { Section } from "../_components/quiet";
import { useReducedMotion } from "../_components/motion";

/* Try it: the visitor operates the till (sell, charge), then scans the tickets it
   issued at the gate. The product island is built like Frag's (dark tokens, app
   surface) but is not aria-hidden, because every control here is real. */

const SALE = "CF-2026-867839";
const VAT = 0.15;
const CAP = 6;
const TIERS = [
  { id: "adult", name: "Adult", note: "", price: 500 },
  { id: "child", name: "Child", note: "Ages 5–12", price: 300 },
  { id: "senior", name: "Senior", note: "", price: 400 },
  { id: "family", name: "Family", note: "For 4 people · 2 adults + 2 children", price: 1400 },
] as const;
type TierId = (typeof TIERS)[number]["id"];

const METHODS = [
  { k: "cash", label: "Cash", Icon: Banknote },
  { k: "card", label: "Card", Icon: CreditCard },
  { k: "bkash", label: "bKash", Icon: Smartphone },
  { k: "qr", label: "QR", Icon: QrCode },
] as const;
type MethodKey = (typeof METHODS)[number]["k"];

const money = (n: number) => `৳${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const money0 = (n: number) => `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

type Ticket = { code: string; tier: string };
type Sale = { tickets: Ticket[]; sub: number; vat: number; total: number; method: string };
type Outcome = "admit" | "used";
type Gate = { code: string; kind: Outcome; n: number };

function Roll({ value, still, className }: { value: number | string; still: boolean; className?: string }) {
  return (
    <span key={still ? "still" : value} className={cn(!still && "cf-try-roll", "inline-block", className)}>
      {value}
    </span>
  );
}

/* the app's own island: .dark tokens + surface, but not aria-hidden */
function Island({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="dark cf-frag cf-frag-surface cf-try-island">
      {children}
    </div>
  );
}

function SellView({ onSold }: { onSold: (s: Sale) => void }) {
  const reduce = useReducedMotion();
  const [qty, setQty] = useState<Record<TierId, number>>({ adult: 0, child: 0, senior: 0, family: 0 });
  const [method, setMethod] = useState<MethodKey>("cash");

  const sub = TIERS.reduce((n, t) => n + qty[t.id] * t.price, 0);
  const vat = Math.round(sub * VAT);
  const total = sub + vat;
  const lead = TIERS.filter((t) => qty[t.id] > 0)
    .map((t) => {
      const q = qty[t.id];
      const plural = t.id === "child" ? "Children" : `${t.name}s`;
      return `${q} ${q === 1 ? t.name : plural}`;
    })
    .join(" · ");

  const bump = (id: TierId, d: number) => setQty((s) => ({ ...s, [id]: Math.min(CAP, Math.max(0, s[id] + d)) }));

  const charge = () => {
    if (sub === 0) return;
    const tickets: Ticket[] = [];
    for (const t of TIERS) {
      for (let k = 0; k < qty[t.id]; k++) {
        tickets.push({ code: `${SALE}-${String(tickets.length + 1).padStart(2, "0")}`, tier: t.name });
      }
    }
    onSold({ tickets, sub, vat, total, method: METHODS.find((m) => m.k === method)!.label });
  };

  return (
    <div className="cf-try-view">
      <div className="flex shrink-0 items-center gap-2 px-4 pb-1 pt-4">
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-md font-semibold">General Admission</div>
          <div className="truncate text-sm text-muted">Any day · no time to pick</div>
        </div>
        <span className="shrink-0 rounded-full bg-subtle px-3 py-1.5 text-sm font-medium text-muted">Fort Main Gate</span>
      </div>

      <div className="cf-try-scroll px-4 pb-3">
        <div className="pb-2 pt-3 text-md font-semibold">Choose tickets</div>
        <div className="flex flex-col gap-[6px]">
          {TIERS.map((t) => {
            const q = qty[t.id];
            return (
              <div key={t.id} className="card-surface flex min-h-[64px] items-center justify-between gap-3 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold leading-snug">{t.name}</div>
                  {t.note && <div className="text-xs leading-tight text-muted">{t.note}</div>}
                  <div className="text-sm font-semibold tabular-nums text-fg">{money0(t.price)}</div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Remove one ${t.name}`}
                    disabled={q === 0}
                    onClick={() => bump(t.id, -1)}
                    className="cf-try-btn flex h-11 w-11 items-center justify-center rounded-full bg-subtle text-fg disabled:text-faint"
                  >
                    <Minus size={16} strokeWidth={2} />
                  </button>
                  <span aria-live="polite" aria-label={`${q} ${t.name}`} className="min-w-6 text-center text-base font-semibold tabular-nums">
                    <Roll value={q} still={reduce} />
                  </span>
                  <button
                    type="button"
                    aria-label={`Add one ${t.name}`}
                    disabled={q >= CAP}
                    onClick={() => bump(t.id, 1)}
                    className="cf-try-btn flex h-11 w-11 items-center justify-center rounded-full bg-inverse text-inverse-fg disabled:opacity-40"
                  >
                    <Plus size={16} strokeWidth={2} />
                  </button>
                </span>
              </div>
            );
          })}
        </div>

        <div className="pb-2 pt-4 text-md font-semibold" id="cf-try-pay-label">
          How is the guest paying?
        </div>
        <div role="radiogroup" aria-labelledby="cf-try-pay-label" className="grid grid-cols-4 gap-2">
          {METHODS.map(({ k, label, Icon }) => {
            const on = method === k;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setMethod(k)}
                className={cn("cf-try-btn flex h-14 flex-col items-center justify-center gap-1 rounded-inner text-sm font-medium", on ? "bg-ember-solid text-on-solid" : "bg-subtle text-fg")}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 border-t border-line px-4 pb-4 pt-3">
        <div className="flex items-baseline justify-between gap-3 text-base">
          <span className="min-w-0 flex-1 truncate">{lead || <span className="text-muted">Choose tickets</span>}</span>
          <span className="shrink-0 font-bold tabular-nums">
            <Roll value={money(sub)} still={reduce} />
          </span>
        </div>
        <div className={cn("mb-2 flex justify-between text-sm text-muted transition-opacity duration-300", sub === 0 && "opacity-0")}>
          <span>VAT 15% · {money(vat)}</span>
          <span className="tabular-nums">Total {money(total)}</span>
        </div>
        <button
          type="button"
          onClick={charge}
          disabled={sub === 0}
          className={cn("cf-try-btn flex h-12 w-full items-center justify-center rounded-full text-base font-semibold tabular-nums", sub > 0 ? "bg-ember-solid text-on-solid" : "bg-subtle text-faint")}
        >
          {sub > 0 ? (
            <>
              Charge&nbsp;<Roll value={money0(total)} still={reduce} />
            </>
          ) : (
            "Charge"
          )}
        </button>
      </div>
    </div>
  );
}

function DoneView({ sale, results, onScan, onReset }: { sale: Sale; results: Record<string, Outcome>; onScan: (code: string) => void; onReset: () => void }) {
  const n = sale.tickets.length;
  return (
    <div className="cf-try-view">
      <div className="flex shrink-0 flex-col items-center px-4 pb-3 pt-5 text-center">
        <span className="cf-try-check flex h-12 w-12 items-center justify-center rounded-full text-success" style={{ background: "color-mix(in srgb, var(--color-success) 16%, transparent)" }}>
          <Check size={24} strokeWidth={2.4} aria-hidden />
        </span>
        <div className="mt-3 text-lg font-semibold">Sale complete</div>
        <div className="mt-0.5 text-sm text-muted">
          {n} {n === 1 ? "ticket" : "tickets"} ready
        </div>
        <div className="mt-0.5 text-sm text-muted">
          Paid by {sale.method} <span className="font-semibold tabular-nums text-fg">{money(sale.total)}</span>
        </div>
      </div>

      <ul className="cf-try-scroll flex list-none flex-col gap-[6px] px-4" aria-label="Tickets">
        {sale.tickets.map((t, i) => {
          const r = results[t.code];
          return (
            <li key={t.code} data-state={r} style={{ ["--i" as string]: Math.min(i, 8) }} className="card-surface cf-try-ticket px-3 py-3">
              <span className="shrink-0 overflow-hidden rounded-md bg-white p-[3px]">
                <Qr value={t.code} size={52} />
              </span>
              <div className="min-w-0 leading-snug">
                <div className="truncate text-base font-semibold">General Admission · {t.tier}</div>
                <div className="truncate text-sm tabular-nums text-muted">{t.code}</div>
                {r && (
                  <div key={r + (r === "used" ? "x" : "")} className={cn("cf-try-tag mt-0.5 inline-flex items-center gap-1 text-sm font-semibold", r === "admit" ? "text-success" : "text-danger")}>
                    {r === "admit" ? <Check size={14} strokeWidth={2.4} aria-hidden /> : <X size={14} strokeWidth={2.4} aria-hidden />}
                    {r === "admit" ? "Let in" : "Already used"}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onScan(t.code)}
                aria-label={`Scan at the gate: ${t.tier} ${t.code}`}
                className="cf-try-btn cf-try-scanbtn inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-subtle px-4 text-sm font-semibold text-fg ring-1 ring-inset ring-line"
              >
                <ScanLine size={16} strokeWidth={1.9} aria-hidden />
                Scan at the gate
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mx-4 mt-3 flex shrink-0 justify-between text-sm text-muted">
        <span className="tabular-nums">
          {money(sale.sub)} + VAT 15% {money(sale.vat)}
        </span>
        <span className="font-semibold tabular-nums text-fg">{money(sale.total)}</span>
      </div>
      <div className="shrink-0 px-4 pb-4 pt-3">
        <button type="button" onClick={onReset} className="cf-try-btn flex h-12 w-full items-center justify-center rounded-full bg-subtle text-base font-semibold ring-1 ring-inset ring-line">
          New sale
        </button>
      </div>
    </div>
  );
}

function GateView({ gate, hasTickets }: { gate: Gate | null; hasTickets: boolean }) {
  return (
    <div className="cf-try-view items-stretch justify-center px-5 py-6">
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-6">
        <div className="cf-try-finder" aria-hidden>
          <i />
          <QrCode size={64} strokeWidth={1.2} />
          <span className="cf-try-sweep" />
        </div>
        <div aria-live="polite" role="status" className="min-h-[260px]">
          {gate ? (
            <div key={gate.n} data-kind={gate.kind} className="cf-try-result flex flex-col items-center gap-3 px-5 py-6 text-center">
              <span className="cf-try-badge">
                {gate.kind === "admit" ? <Check size={30} strokeWidth={2.6} aria-hidden /> : <X size={30} strokeWidth={2.6} aria-hidden />}
              </span>
              <div className="text-xl font-semibold">{gate.kind === "admit" ? "Let in" : "Already used"}</div>
              {gate.kind === "used" && <div className="max-w-[320px] text-sm text-fg-secondary">This ticket was already used. Send them to the counter.</div>}
              <div className="text-sm tabular-nums text-muted">{gate.code}</div>
            </div>
          ) : (
            <p className="mx-auto max-w-[300px] pt-6 text-center text-base text-muted">{hasTickets ? "Choose Scan at the gate on a ticket." : "Sell a ticket first, then scan it here."}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function Try() {
  const [sale, setSale] = useState<Sale | null>(null);
  const [results, setResults] = useState<Record<string, Outcome>>({});
  const [gate, setGate] = useState<Gate | null>(null);
  const [seq, setSeq] = useState(0);

  const scan = (code: string) => {
    const kind: Outcome = results[code] ? "used" : "admit";
    setResults((r) => ({ ...r, [code]: kind === "admit" ? "admit" : "used" }));
    setGate({ code, kind, n: seq + 1 });
    setSeq((s) => s + 1);
  };
  const reset = () => {
    setSale(null);
    setResults({});
    setGate(null);
  };

  return (
    <Section id="try" title="Try the till." tail="Sell a ticket, then scan it at the gate.">
      {/* v14: two real devices on one desk — the Go till on a tablet, the gate
          scanner on a phone — joined by a perforation. Each scan sends a bead
          from the till to the gate before the answer lands. */}
      <div data-reveal className="cf-try-desk">
        <figure className="cf-try-device cf-try-tablet">
          <div className="cf-try-screen">
            <Island label="Counterfoil Go till: choose tickets, then charge">
              {sale ? <DoneView sale={sale} results={results} onScan={scan} onReset={reset} /> : <SellView onSold={setSale} />}
            </Island>
          </div>
          <figcaption className="cf-try-cap">
            <strong>Sell.</strong> Pick tickets and take payment.
          </figcaption>
        </figure>
        <div className="cf-try-link" aria-hidden>
          <span className="cf-try-dash" />
          {gate && <span key={gate.n} className="cf-try-bead" />}
        </div>
        <figure className="cf-try-device cf-try-phone">
          <div className="cf-try-screen" data-kind={gate?.kind}>
            <Island label="Counterfoil Go scanner at the gate">
              <GateView gate={gate} hasTickets={!!sale} />
            </Island>
          </div>
          <figcaption className="cf-try-cap">
            <strong>Scan.</strong> Scan a ticket twice to see the second answer.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
