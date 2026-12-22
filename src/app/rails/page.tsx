"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Ban, CalendarClock, Hourglass, KeyRound, PauseCircle, Scale, Send, Wallet, type LucideIcon } from "lucide-react";
import { AreaChart, Card, Notice, PageShell, StatStrip, type ChartPoint } from "@/components/ui";
import {
  CREDENTIALS,
  DELIVERIES,
  MARKETPLACE,
  ORDERS,
  ORDER_STATUS,
  PAYOUTS,
  RAILS_NOW,
  VENUES,
  collectedOn,
  commissionOn,
  creditUsed,
  isPaidSale,
  venueById,
  type OrderStatus,
} from "./_lib/data";
import { date, day, money, moneyShort, pct, ago, when } from "./_lib/format";
import { OrderSheet, OrderStatusPill, venueName } from "./_parts/OrderSheet";

const DAY_MS = 86_400_000;
const dhakaDay = (t: number) => new Date(t + 6 * 3_600_000).toISOString().slice(0, 10);

const FLOW: OrderStatus[] = ["placing", "awaiting_payment", "partially_paid", "fulfilled"];
const OFF_RAMPS: OrderStatus[] = ["expired", "failed", "payment_stranded", "refunded"];

interface Attention {
  key: string;
  tone: "warning" | "danger" | "info";
  Icon: LucideIcon;
  title: string;
  body: React.ReactNode;
  action: { label: string; href: string };
}

const TONE = {
  danger: "border-danger-line bg-danger-wash text-danger",
  warning: "border-warning-line bg-warning-wash text-warning",
  info: "border-info-line bg-info-wash text-info",
} as const;

export default function Page() {
  const [openId, setOpenId] = useState<string | null>(null);

  const d = useMemo(() => {
    const since = RAILS_NOW - 14 * DAY_MS;
    const recent = ORDERS.filter((o) => isPaidSale(o) && Date.parse(o.placedAt) >= since);
    const sales = recent.reduce((s, o) => s + collectedOn(o), 0);
    const commission = recent.reduce((s, o) => s + commissionOn(collectedOn(o), o.commissionBps), 0);

    const credit = creditUsed();

    const counts = new Map<OrderStatus, number>();
    for (const o of ORDERS) counts.set(o.status, (counts.get(o.status) ?? 0) + 1);

    /* Daily paid sales for the last 14 Dhaka days, oldest first. */
    const days = Array.from({ length: 14 }, (_, i) => dhakaDay(RAILS_NOW - (13 - i) * DAY_MS));
    const perDay = new Map(days.map((k) => [k, 0]));
    for (const o of recent) {
      const k = dhakaDay(Date.parse(o.placedAt));
      if (perDay.has(k)) perDay.set(k, perDay.get(k)! + collectedOn(o));
    }
    const points: ChartPoint[] = days.map((k) => ({ label: day(k), title: date(k), value: perDay.get(k) ?? 0 }));

    const latest = ORDERS.find((o) => o.status === "fulfilled") ?? ORDERS.find(isPaidSale);

    /* Needs attention, each derived from the data. */
    const items: Attention[] = [];
    for (const o of ORDERS.filter((x) => x.status === "payment_stranded")) {
      items.push({
        key: o.id,
        tone: "danger",
        Icon: Hourglass,
        title: `Payment stuck on ${o.number}`,
        body:
          o.strandReason === "ACKNOWLEDGEMENT_STUCK" ? (
            <>
              The buyer paid and tickets are not out yet (<span className="font-mono">ACKNOWLEDGEMENT_STUCK</span>). Don’t refund: Rails is retrying.
            </>
          ) : (
            "The buyer paid but the order had expired. Refund the buyer."
          ),
        action: { label: "See order", href: "/rails/sales?status=payment_stranded" },
      });
    }
    for (const p of PAYOUTS.filter((x) => x.status === "disputed")) {
      items.push({
        key: p.id,
        tone: "danger",
        Icon: Scale,
        title: `${venueName(p.venueId)} disputed a payout`,
        body: `“${p.disputeReason}”`,
        action: { label: "Fix in Settlement", href: "/rails/settlement" },
      });
    }
    for (const v of VENUES.filter((x) => !x.payoutAccount)) {
      items.push({
        key: `acct-${v.id}`,
        tone: "warning",
        Icon: Wallet,
        title: `${v.name} has no payout number`,
        body: "Ask them to set one in Counterfoil, so a payout records where it went.",
        action: { label: "Open Settlement", href: "/rails/settlement" },
      });
    }
    const retrying = DELIVERIES.filter((x) => x.status === "retrying").length;
    const failed = DELIVERIES.filter((x) => x.status === "failed").length;
    if (retrying + failed > 0) {
      items.push({
        key: "hooks",
        tone: "warning",
        Icon: Send,
        title: "Webhooks your server did not answer",
        body: [retrying ? `${retrying} retrying` : "", failed ? `${failed} gave up after 9 attempts` : ""].filter(Boolean).join(", ") + ". Check that your server is up.",
        action: { label: "See deliveries", href: "/rails/developers/webhooks" },
      });
    }
    for (const c of CREDENTIALS.filter((x) => x.status === "active" && x.expiresOn)) {
      items.push({
        key: c.id,
        tone: "info",
        Icon: KeyRound,
        title: `${c.name} credential expires ${day(c.expiresOn!)}`,
        body: "It stops working at the end of that day. Make a new one before then.",
        action: { label: "Open credentials", href: "/rails/developers" },
      });
    }
    for (const v of VENUES.filter((x) => x.status === "paused")) {
      items.push({
        key: `paused-${v.id}`,
        tone: "info",
        Icon: PauseCircle,
        title: `${v.name} is paused`,
        body: "Its slots are off sale on Turfly until you turn it back on.",
        action: { label: "Open Venues", href: "/rails/venues" },
      });
    }

    return { sales, commission, paidCount: recent.length, credit, counts, points, latest, items };
  }, []);

  const { credit } = d;
  const usedPct = credit.used / credit.limit;
  const seg = (v: number) => `${Math.max(0, (v / credit.limit) * 100)}%`;
  const latest = d.latest;
  const latestVenue = latest ? venueById(latest.venueId) : undefined;
  const recentOrders = ORDERS.slice(0, 6);
  const open = ORDERS.find((o) => o.id === openId) ?? null;

  return (
    <PageShell title="Overview" description="Where Turfly’s sales of Counterfoil venues stand today.">
      <div className="grid min-w-0 gap-wide lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-wide lg:col-span-2">
          <StatStrip
            items={[
              { key: "sales", label: "Sales", value: money(d.sales), context: `${d.paidCount} paid orders in 14 days` },
              { key: "comm", label: "Commission earned", value: money(d.commission), context: "Last 14 days" },
              { key: "owed", label: "Owed to venues", value: money(credit.owed), context: "Before commission" },
              { key: "left", label: "Credit left", value: money(credit.left), context: `of ${money(credit.limit)} limit`, tone: usedPct > 0.8 ? "warning" : undefined },
            ]}
          />

          <Card title="Follow the money" as="section">
            <div className="flex flex-col gap-section">
              <p className="text-base text-muted">
                Your credit limit is the most you may owe venues plus hold for unpaid orders, before commission. {MARKETPLACE.name} has used {pct(Math.round(usedPct * 10_000))} of {money(credit.limit)}.
              </p>
              <div
                role="img"
                aria-label={`Of ${money(credit.limit)}: ${money(credit.owed)} owed to venues, ${money(credit.held)} held for unpaid orders, ${money(credit.left)} free`}
                className="flex h-3 w-full overflow-hidden rounded-full bg-subtle ring-1 ring-inset ring-line"
              >
                <div className="h-full bg-fg" style={{ width: seg(credit.owed) }} />
                <div className="h-full bg-ember" style={{ width: seg(credit.held) }} />
              </div>
              <dl className="grid gap-comfortable sm:grid-cols-3">
                {[
                  { k: "owed", dot: "bg-fg", label: "Owed to venues", v: credit.owed, help: "Collected, less payouts confirmed" },
                  { k: "held", dot: "bg-ember", label: "Reserved for unpaid orders", v: credit.held, help: "Released if they expire" },
                  { k: "free", dot: "bg-subtle ring-1 ring-inset ring-strong", label: "Free", v: credit.left, help: "What you can still sell" },
                ].map((s) => (
                  <div key={s.k} className="flex min-w-0 flex-col gap-inline">
                    <dt className="flex items-center gap-tight text-sm text-muted">
                      <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${s.dot}`} />
                      {s.label}
                    </dt>
                    <dd className="text-xl font-semibold text-fg">{money(s.v)}</dd>
                    <dd className="text-sm text-muted">{s.help}</dd>
                  </div>
                ))}
              </dl>
              {latest && latestVenue && (
                <p className="flex flex-col gap-inline border-t border-hairline pt-section text-base text-muted">
                  <span className="text-sm">Latest paid order</span>
                  <span>
                    <span className="font-mono text-fg">{latest.number}</span> {money(latest.total)} · you keep <strong className="font-semibold text-fg">{money(latest.commission)}</strong> commission ·{" "}
                    {latestVenue.name} is owed <strong className="font-semibold text-fg">{money(latest.netToVenue)}</strong>
                  </span>
                </p>
              )}
              {usedPct > 0.8 && (
                <Notice tone="warning" action={{ label: "Go to Settlement", href: "/rails/settlement" }}>
                  At the limit, new orders are refused with <span className="font-mono">CREDIT_LIMIT_EXCEEDED</span>. Pay venues to free credit.
                </Notice>
              )}
            </div>
          </Card>

          <Card title="Sales" as="section" actions={<span className="text-sm text-muted">Paid, last 14 days</span>}>
            <AreaChart points={d.points} fmt={money} fmtAxis={moneyShort} valueLabel="Paid sales" height={240} legend={false} grid="solid" />
          </Card>

          <Card
            title="Latest orders"
            as="section"
            padding="none"
            actions={
              <Link href="/rails/sales" className="inline-flex min-h-11 items-center gap-inline text-sm font-medium text-brand-foreground hover:underline md:min-h-0">
                View all sales <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
              </Link>
            }
          >
            <ul className="flex flex-col">
              {recentOrders.map((o) => (
                <li key={o.id} className="border-t border-hairline first:border-t-0">
                  <button type="button" onClick={() => setOpenId(o.id)} className="flex min-h-14 w-full items-center gap-section px-card py-comfortable text-left hover:bg-subtle">
                    <span className="flex min-w-0 flex-1 flex-col gap-inline">
                      <span className="font-mono text-base text-fg">{o.number}</span>
                      <span className="truncate text-sm text-muted">
                        {venueName(o.venueId)} · {when(o.placedAt)} ({ago(o.placedAt)})
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-inline">
                      <span className="text-base font-medium text-fg">{money(o.total)}</span>
                      <OrderStatusPill status={o.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-wide">
          <Card title="Needs attention" as="section" actions={<span className="text-sm text-muted">{d.items.length}</span>}>
            {d.items.length === 0 ? (
              <p className="text-base text-muted">Nothing needs you right now.</p>
            ) : (
              <ul className="flex flex-col gap-tight">
                {d.items.map((n) => (
                  <li key={n.key} className={`flex gap-comfortable rounded-card border p-comfortable ${TONE[n.tone].split(" ").slice(0, 2).join(" ")}`}>
                    <n.Icon size={18} strokeWidth={1.5} aria-hidden className={`mt-0.5 shrink-0 ${TONE[n.tone].split(" ")[2]}`} />
                    <div className="flex min-w-0 flex-col gap-inline">
                      <p className="text-base font-medium text-fg">{n.title}</p>
                      <p className="text-sm text-fg-secondary">{n.body}</p>
                      <Link href={n.action.href} className="inline-flex min-h-11 w-fit items-center gap-inline text-sm font-medium text-fg hover:underline md:min-h-0">
                        {n.action.label} <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Orders right now" as="section" actions={<span className="text-sm text-muted">{ORDERS.length} in all</span>}>
            <div className="flex flex-col gap-section">
              <div className="grid grid-cols-2 gap-tight">
                {FLOW.map((s) => (
                  <Tile key={s} status={s} n={d.counts.get(s) ?? 0} />
                ))}
              </div>
              <div className="flex flex-col gap-tight">
                <p className="flex items-center gap-tight text-sm text-muted">
                  <Ban size={14} strokeWidth={1.5} aria-hidden /> Other ways an order ends
                </p>
                <div className="grid grid-cols-2 gap-tight">
                  {OFF_RAMPS.map((s) => (
                    <Tile key={s} status={s} n={d.counts.get(s) ?? 0} />
                  ))}
                </div>
              </div>
              <p className="flex items-start gap-tight text-sm text-muted">
                <CalendarClock size={14} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0" />
                Pick a state to see its orders.
              </p>
            </div>
          </Card>
        </div>
      </div>
      <OrderSheet order={open} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}

function Tile({ status, n }: { status: OrderStatus; n: number }) {
  const s = ORDER_STATUS[status];
  return (
    <Link
      href={`/rails/sales?status=${status}`}
      className="flex min-h-11 min-w-0 flex-col gap-inline rounded-card border border-line bg-card p-comfortable transition-colors hover:border-strong hover:bg-subtle"
    >
      <span className="text-xl font-semibold text-fg">{n}</span>
      <span className="truncate text-sm text-muted">
                {s.label}
      </span>
    </Link>
  );
}
