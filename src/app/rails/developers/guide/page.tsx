"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button, Card, PageShell, Select, StatusPill } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ERROR_CODES, MARKETPLACE, ORDER_STATUS, WEBHOOK_EVENTS, commissionOn, type OrderStatus } from "../../_lib/data";
import { money } from "../../_lib/format";
import { ApiPath, CodeBlock } from "../_parts/CodeBlock";
import { DevNav } from "../_parts/DevNav";

/* ------------------------------------------------------------------ content */

interface Item {
  id: string;
  kind: "step" | "break";
  n?: number;
  phase?: 1 | 2;
  title: string;
  line: string;
  who: string;
  services: string;
  detail: string;
  apis: string[];
  webhook?: string;
  code?: { caption: string; code: string }[];
  errors?: string[];
  note?: string;
}

const STEPS: Item[] = [
  {
    id: "s1", kind: "step", n: 1, phase: 1, title: "Venue lists itself", line: "The operator joins Turfly and lists what it sells.",
    who: "Venue operator", services: "Counterfoil OS, Rails",
    detail: "The operator registers with the marketplace in Counterfoil OS and lists catalogs to sell here. The marketplace sets the commission. Counterfoil activates the marketplace and sets its credit limit.",
    apis: ["POST /rails/v2/operator/registrations", "POST /rails/v2/operator/locations/{location_id}/listings"],
  },
  {
    id: "s2", kind: "step", n: 2, phase: 1, title: "Buyer browses", line: "Your site shows venues, slots and prices.",
    who: "Your server", services: "Rails API",
    detail: "Your server swaps its credential for a token that lasts 15 minutes, then reads venues, catalogs, slots and prices to show the buyer what is free. There is no refresh token: ask for a new one.",
    apis: ["POST /rails/v2/auth/token", "GET /rails/v2/venues", "GET /rails/v2/catalogs/{catalog_id}/slots", "POST /rails/v2/quotes"],
    code: [{ caption: "Request", code: `POST /rails/v2/auth/token\n{\n  "grant_type": "client_credentials",\n  "client_id": "cf_...",\n  "client_secret": "..."\n}` }],
    errors: ["PARTNER_CREDENTIALS_INVALID", "TOKEN_INVALID", "NOT_FOUND"],
    note: "Amounts are in poisha: 150000 is ৳1,500.",
  },
  {
    id: "s3", kind: "step", n: 3, phase: 1, title: "Slot is held", line: "Adding a slot to the cart holds it.",
    who: "Your server", services: "Rails carts",
    detail: "Adding a slot to the cart holds it for 5 minutes. Each cart change renews the hold, up to 15 minutes from the first one. A cart belongs to one venue.",
    apis: ["POST /rails/v2/carts", "POST /rails/v2/carts/{cart_id}/lines"],
    code: [{ caption: "Request", code: `POST /rails/v2/carts/{cart_id}/lines\n{\n  "catalog_id": "3a8f...",\n  "quantity": 1,\n  "start_date": "2026-12-01",\n  "start_time": "18:00",\n  "duration_minutes": 60\n}` }],
    errors: ["CAPACITY_UNAVAILABLE", "CART_VENUE_MISMATCH", "CART_HOLD_LIMIT_REACHED"],
  },
  {
    id: "s4", kind: "step", n: 4, phase: 1, title: "Order is placed", line: "Credit is reserved and a pay-by time is set.",
    who: "Your server", services: "Rails orders",
    detail: "The full price is reserved against your credit limit. Over the limit, the order is refused. The response says what the buyer owes, what you keep and what the venue gets.",
    apis: ["POST /rails/v2/orders"],
    code: [
      { caption: "Request", code: `POST /rails/v2/orders\n{\n  "cart_id": "e1d2...",\n  "buyer_name": "Rahim Uddin",\n  "buyer_phone": "+8801711000000"\n}` },
      { caption: "Response · 201", code: `{\n  "order_number": "GT-000123",\n  "status": "awaiting_payment",\n  "total": { "amount": 150000, "currency": "BDT" },\n  "commission": 15000,\n  "net_to_venue": 135000,\n  "min_settle": 150000,\n  "pay_by": "2026-12-01T17:50:00+06:00"\n}` },
    ],
    errors: ["CREDIT_LIMIT_EXCEEDED", "CAPACITY_UNAVAILABLE", "DOWNSTREAM_UNAVAILABLE"],
  },
  {
    id: "s5", kind: "step", n: 5, phase: 2, title: "Buyer pays you", line: "The money goes to you, not to Counterfoil.",
    who: "Buyer, your gateway", services: "bKash, Nagad, card",
    detail: "The money goes to you, never to Counterfoil. Take the full price, or a deposit if the venue allows one. A deposit must cover at least the venue's minimum and the commission.",
    apis: [],
    note: "No Rails call happens at this step.",
  },
  {
    id: "s6", kind: "step", n: 6, phase: 2, title: "Tickets are issued", line: "You record the payment and tickets go out.",
    who: "Your server", services: "Rails orders, tickets",
    detail: "Record what the buyer paid. Rails applies it to the order and issues the tickets. Reporting the same gateway reference again changes nothing.",
    apis: ["POST /rails/v2/orders/{order_id}/payments"],
    webhook: "order.fulfilled",
    code: [
      { caption: "Request", code: `POST /rails/v2/orders/{order_id}/payments\n{\n  "amount": { "amount": 150000, "currency": "BDT" },\n  "method": "e-wallet",\n  "gateway": "bkash",\n  "gateway_reference": "TRX9A8B7C6D5"\n}` },
      { caption: "Response · 200", code: `{\n  "status": "fulfilled",\n  "tickets_issued": true,\n  "replayed": false,\n  "amount_due": 0\n}` },
    ],
    errors: ["BELOW_MIN_SETTLE", "PAYMENT_OUT_OF_RANGE", "INVENTORY_GONE", "ALREADY_PAID"],
  },
  {
    id: "s7", kind: "step", n: 7, phase: 2, title: "Guest visits", line: "Venue staff scan the ticket.",
    who: "Venue staff", services: "Counterfoil Go",
    detail: "Venue staff scan the ticket in Counterfoil Go. A Rails ticket is a normal Counterfoil ticket. Counterfoil Go makes this call; you do not.",
    apis: ["POST /entitlements/v2/redemptions"],
  },
  {
    id: "s8", kind: "step", n: 8, phase: 2, title: "Venue gets its share", line: "You pay the venue and report it.",
    who: "Your finance team", services: "Rails settlement",
    detail: "Pay the venue what you owe it, then report the payout. The debt drops only when the venue confirms the money arrived.",
    apis: ["POST /rails/v2/settlement/payouts"],
    code: [{ caption: "Request", code: `POST /rails/v2/settlement/payouts\n{\n  "tenant_id": "5e2d...",\n  "amount": { "amount": 135000, "currency": "BDT" },\n  "paid_on": "2026-12-08",\n  "reference": "BKASH-TRX-9F3K2L"\n}` }],
    errors: ["SCOPE_DENIED", "CONFLICT"],
  },
];

const doThis = (id: string) => WEBHOOK_EVENTS.find((e) => e.id === id)?.doThis ?? "";

const BREAKS: Item[] = [
  {
    id: "b1", kind: "break", title: "Buyer never pays", line: "The pay-by time passes.", who: "Rails", services: "Rails orders",
    detail: `The order is not paid by its pay-by time. ${ORDER_STATUS.expired.means} ${doThis("order.expired")}.`,
    apis: [], webhook: "order.expired",
  },
  {
    id: "b2", kind: "break", title: "Slot lost before tickets", line: "Payment arrives, the slot is gone.", who: "Rails", services: "Rails orders",
    detail: `The slot was taken before the payment could be applied. ${ORDER_STATUS.failed.means} ${doThis("order.failed")}.`,
    apis: [], webhook: "order.failed", errors: ["INVENTORY_GONE"],
  },
  {
    id: "b3", kind: "break", title: "Payment can't be applied", line: "Paid, but no tickets yet.", who: "Rails", services: "Rails orders",
    detail: "The buyer paid, but Rails could not issue the tickets yet. Read the reason on the order. If it is ACKNOWLEDGEMENT_STUCK, Rails is still retrying: do not refund. Otherwise refund the buyer.",
    apis: [], webhook: "order.payment_stranded",
  },
  {
    id: "b4", kind: "break", title: "Order is refunded", line: "The buyer gets the money back.", who: "Your server", services: "Rails orders",
    detail: `${ORDER_STATUS.refunded.means} Refund the buyer on your gateway, then report it to Rails. ${doThis("order.refunded")}.`,
    apis: ["POST /rails/v2/orders/{order_id}/refunds"], webhook: "order.refunded",
  },
];
const ALL = [...STEPS, ...BREAKS];

const SECTIONS = [
  { id: "intro", label: "Introduction" },
  { id: "sale", label: "A sale, step by step" },
  { id: "money", label: "Follow the money" },
  { id: "states", label: "Order states" },
  { id: "privacy", label: "Who sees the buyer's details" },
  { id: "errors", label: "Errors" },
  { id: "staging", label: "Try it on staging" },
];

const PHASES = [
  { phase: 1 as const, title: "Find and hold", hint: "Before any money moves" },
  { phase: 2 as const, title: "Pay and settle", hint: "You hold the money" },
];

/* ------------------------------------------------------------------ page */

export default function Page() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = SECTIONS.find((s) => seen.get(s.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "0px 0px -65% 0px" },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    setActive(id);
  };

  return (
    <PageShell title="Integration guide" description="How Turfly sells Counterfoil venues on its own site, from the first token to the venue's payout.">
      <div className="flex flex-col gap-major">
        <DevNav />
        <div className="grid gap-major lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-wide">
          <aside aria-label="Contents" className="lg:sticky lg:top-section lg:self-start">
            <div className="lg:hidden">
              <Select aria-label="Jump to a section" value={active} onChange={go} options={SECTIONS.map((s) => ({ value: s.id, label: s.label }))} />
            </div>
            <nav className="hidden lg:block">
              <p className="mb-tight text-sm font-medium text-muted">On this page</p>
              <ul className="flex flex-col border-l border-hairline">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={(e) => { e.preventDefault(); go(s.id); }}
                      aria-current={active === s.id ? "location" : undefined}
                      className={cn(
                        "-ml-px block border-l-2 py-tight pl-comfortable text-sm transition-colors duration-quick",
                        active === s.id ? "border-ember-solid font-medium text-fg" : "border-transparent text-muted hover:text-fg",
                      )}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="flex min-w-0 flex-col gap-hero">
            <Section id="intro" title="Introduction">
              <p className="max-w-prose text-base text-fg">
                Rails lets Turfly sell Counterfoil venues on its own site. You take the buyer&apos;s money; Counterfoil keeps the slots, orders, tickets and books.
              </p>
              <p className="max-w-prose text-base text-fg">
                Your server signs in with a credential, finds a slot, holds it, places an order and records the payment. Counterfoil issues the ticket and works out what you owe the venue.
              </p>
            </Section>

            <Section id="sale" title="A sale, step by step" wide>
              <Flow />
            </Section>

            <Section id="money" title="Follow the money">
              <MoneyTable />
              <p className="max-w-prose text-base text-fg">Commission is worked out on the price without VAT. If the venue collects part of the price at its counter, that part is the venue&apos;s own sale.</p>
            </Section>

            <Section id="states" title="Order states">
              <DocTable
                template="minmax(0,13rem) minmax(0,11rem) minmax(0,1fr)"
                head={["State", "Label", "Means"]}
                rows={(Object.keys(ORDER_STATUS) as OrderStatus[]).map((k) => [
                  <span key="a" className="font-mono text-sm text-fg">{k}</span>,
                  <span key="b" className="inline-flex"><StatusPill tone={ORDER_STATUS[k].tone}>{ORDER_STATUS[k].label}</StatusPill></span>,
                  <span key="c">{ORDER_STATUS[k].means}</span>,
                ])}
              />
            </Section>

            <Section id="privacy" title="Who sees the buyer's details">
              <ul className="flex max-w-prose list-disc flex-col gap-tight pl-major text-base text-fg marker:text-muted">
                <li>The marketplace keeps the full record of each buyer.</li>
                <li>This panel shows the buyer&apos;s name and a masked phone number. Venue staff see the same: a name and a masked phone.</li>
                <li>Buyers are not added to the operator&apos;s customer list.</li>
                <li>Counterfoil uses the phone number only for tickets and order messages, never for marketing.</li>
              </ul>
            </Section>

            <Section id="errors" title="Errors">
              <DocTable
                template="minmax(0,17rem) minmax(0,1fr)"
                head={["Code", "What it means and what to do"]}
                rows={Object.entries(ERROR_CODES).map(([code, text]) => [<span key="a" className="font-mono text-sm text-fg">{code}</span>, <span key="b">{text}</span>])}
              />
            </Section>

            <Section id="staging" title="Try it on staging">
              <p className="max-w-prose text-base text-fg">
                Staging runs at <span className="break-all font-mono text-sm">{MARKETPLACE.apiBase.staging}</span>. Orders there are practice orders. Create a staging credential on the API credentials page, then ask for a token:
              </p>
              <CodeBlock
                label="token request"
                caption="curl"
                code={`curl -X POST ${MARKETPLACE.apiBase.staging}/rails/v2/auth/token \\\n  -H "Content-Type: application/json" \\\n  -d '{"grant_type":"client_credentials","client_id":"cf_...","client_secret":"..."}'`}
              />
            </Section>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function Section({ id, title, children, wide }: { id: string; title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex scroll-mt-section flex-col gap-section">
      <h2 id={`${id}-h`} className="text-lg font-semibold text-fg">{title}</h2>
      <div className={cn("flex min-w-0 flex-col gap-section", wide && "gap-major")}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ the flow */

function Flow() {
  const [sel, setSel] = useState("s1");
  const panel = useRef<HTMLDivElement>(null);
  const index = ALL.findIndex((i) => i.id === sel);
  const item = ALL[index];

  const move = (d: number) => {
    const next = ALL[index + d];
    if (next) setSel(next.id);
  };

  return (
    <div className="flex flex-col gap-major">
      {PHASES.map((p) => (
        <div key={p.phase} className="flex flex-col gap-section">
          <div className="flex flex-wrap items-baseline gap-x-tight">
            <h3 className="text-md font-semibold text-fg">{p.title}</h3>
            <span className="text-sm text-muted">{p.hint}</span>
          </div>
          <ol className="grid gap-section sm:grid-cols-2 lg:grid-cols-4 lg:gap-major">
            {STEPS.filter((s) => s.phase === p.phase).map((s, i, all) => (
              <li key={s.id} className="relative">
                <StepCard item={s} selected={sel === s.id} onSelect={() => setSel(s.id)} />
                {i < all.length - 1 && <Connector />}
              </li>
            ))}
          </ol>
        </div>
      ))}

      <div className="flex flex-col gap-section rounded-card border border-danger-line bg-danger-wash p-card">
        <div className="flex flex-wrap items-baseline gap-x-tight">
          <h3 className="text-md font-semibold text-fg">If it breaks</h3>
          <span className="text-sm text-muted">What Rails tells you, and what to do</span>
        </div>
        <ul className="grid gap-section sm:grid-cols-2 lg:grid-cols-4 lg:gap-major">
          {BREAKS.map((b) => (
            <li key={b.id}><StepCard item={b} selected={sel === b.id} onSelect={() => setSel(b.id)} /></li>
          ))}
        </ul>
      </div>

      <div
        ref={panel}
        tabIndex={0}
        aria-label={`Details: ${item.title}`}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
          if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
        }}
        className="scroll-mt-section rounded-card border border-line bg-card p-card outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Detail item={item} />
        <div className="mt-major flex items-center justify-between gap-section border-t border-hairline pt-section">
          <Button variant="secondary" size="sm" icon={<ArrowLeft size={16} aria-hidden />} disabled={index === 0} onClick={() => move(-1)}>Previous</Button>
          <span className="text-sm text-muted" aria-live="polite">{index + 1} of {ALL.length}</span>
          <Button variant="secondary" size="sm" disabled={index === ALL.length - 1} onClick={() => move(1)}>
            Next <ArrowRight size={16} aria-hidden className="ml-inline inline" />
          </Button>
        </div>
      </div>
    </div>
  );
}

/** A hairline wire with an arrowhead, between two cards in a row. Desktop only. */
function Connector() {
  return (
    <span aria-hidden className="absolute left-full top-1/2 hidden w-major -translate-y-1/2 items-center lg:flex">
      <span className="h-px flex-1 bg-fg/35" />
      <span className="-ml-1 h-1.5 w-1.5 rotate-45 border-r border-t border-fg/35" />
    </span>
  );
}

function StepCard({ item, selected, onSelect }: { item: Item; selected: boolean; onSelect: () => void }) {
  const brk = item.kind === "break";
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex h-full w-full flex-col items-start gap-tight rounded-card border bg-card p-section text-left transition-colors duration-quick",
        selected ? "border-ember-solid" : brk ? "border-danger-line hover:border-strong" : "border-hairline hover:border-strong",
      )}
    >
      {!brk && (
        <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold", selected ? "bg-ember-solid text-on-solid" : "bg-subtle text-fg")}>{item.n}</span>
      )}
      <span className="text-base font-semibold text-fg">{item.title}</span>
      <span className="text-sm text-muted">{item.line}</span>
      <span className="mt-auto flex flex-col gap-inline pt-tight text-xs text-muted">
        <span><span className="text-fg">Who</span> · {item.who}</span>
        <span>{item.services}</span>
      </span>
    </button>
  );
}

function Detail({ item }: { item: Item }) {
  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-inline">
        <p className="text-sm text-muted">{item.kind === "step" ? `Step ${item.n}` : "If it breaks"}</p>
        <h3 className="text-lg font-semibold text-fg">{item.title}</h3>
      </div>
      <p className="max-w-prose text-base text-fg">{item.detail}</p>
      <dl className="grid gap-section sm:grid-cols-2">
        <div className="flex flex-col gap-inline"><dt className="text-sm text-muted">Who</dt><dd className="text-base text-fg">{item.who} · {item.services}</dd></div>
        {item.webhook && (
          <div className="flex flex-col gap-inline">
            <dt className="text-sm text-muted">Webhook sent</dt>
            <dd><span className="font-mono text-sm text-fg">{item.webhook}</span><span className="block text-sm text-muted">{doThis(item.webhook)}</span></dd>
          </div>
        )}
        {item.apis.length > 0 && (
          <div className="flex min-w-0 flex-col gap-inline sm:col-span-2">
            <dt className="text-sm text-muted">API calls</dt>
            <dd className="flex flex-col gap-inline">{item.apis.map((a) => <ApiPath key={a} path={a} />)}</dd>
          </div>
        )}
      </dl>
      {item.code?.map((c) => <CodeBlock key={c.caption} code={c.code} caption={c.caption} label={`${item.title} ${c.caption.toLowerCase()}`} />)}
      {item.note && <p className="max-w-prose text-sm text-muted">{item.note}</p>}
      {item.errors && item.errors.length > 0 && (
        <div className="flex flex-col gap-tight">
          <h4 className="text-sm font-medium text-muted">Common errors</h4>
          <DocTable
            template="minmax(0,17rem) minmax(0,1fr)"
            head={["Code", "What to do"]}
            rows={item.errors.map((c) => [<span key="a" className="font-mono text-sm text-fg">{c}</span>, <span key="b">{ERROR_CODES[c]}</span>])}
          />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ tables */

/** A table that becomes stacked rows on a phone. Columns share one grid template. */
function DocTable({ head, template, rows }: { head: string[]; template: string; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-hidden rounded-card border border-hairline bg-card">
      <div className="hidden gap-major border-b border-hairline px-section py-tight text-sm text-muted sm:grid" style={{ gridTemplateColumns: template }}>
        {head.map((h) => <span key={h}>{h}</span>)}
      </div>
      <ul className="divide-y divide-hairline">
        {rows.map((r, i) => (
          <li key={i} className="grid gap-inline px-section py-comfortable text-base text-fg sm:items-baseline sm:gap-major [grid-template-columns:minmax(0,1fr)] sm:[grid-template-columns:var(--cols)]" style={{ "--cols": template } as React.CSSProperties}>
            {r.map((cell, j) => <div key={j} className="min-w-0 break-words">{cell}</div>)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MoneyTable() {
  const price = 150_000;
  const commission = commissionOn(price, 1000);
  return (
    <Card padding="none">
      <p className="px-section pt-section text-sm text-muted">A ৳1,500 booking at 10% commission</p>
      <dl className="divide-y divide-hairline">
        {[
          ["Buyer pays you", money(price), "The full price, on your gateway."],
          ["You keep", money(commission), "10% of the price without VAT."],
          ["You pay the venue", money(price - commission), "What is left after your commission."],
        ].map(([a, b, c]) => (
          <div key={a} className="grid gap-inline px-section py-comfortable sm:grid-cols-[minmax(0,14rem)_minmax(0,8rem)_minmax(0,1fr)] sm:items-baseline sm:gap-major">
            <dt className="text-base text-fg">{a}</dt>
            <dd className="text-base font-semibold text-fg sm:text-right">{b}</dd>
            <dd className="text-sm text-muted">{c}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
