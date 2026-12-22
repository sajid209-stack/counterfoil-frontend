"use client";

import { useMemo, useState } from "react";
import { Hourglass, KeyRound, PauseCircle, Scale, Send, Wallet, type LucideIcon } from "lucide-react";
import { AreaChart, Notice, PageShell, type ChartPoint } from "@/components/ui";
import { AttentionList, AttentionRow, Card, Figures, Meter, Row, Rows, StatusDot, type Tone } from "./_components/kit";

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

/** The severity in words, for a screen reader: the icon's colour is never the only carrier. */
const TONE_WORD: Partial<Record<Tone, string>> = { danger: "Urgent", warning: "Needs a look", info: "For your information" };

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
  const share = (v: number) => v / credit.limit;
  const latest = d.latest;
  const latestVenue = latest ? venueById(latest.venueId) : undefined;
  const recentOrders = ORDERS.slice(0, 5);
  const open = ORDERS.find((o) => o.id === openId) ?? null;

  return (
    <PageShell title="Overview" description="Where Turfly’s sales of Counterfoil venues stand today.">
      <div className="flex min-w-0 flex-col gap-wide">
        <Figures
          items={[
            { key: "sales", label: "Sales", value: money(d.sales), note: `${d.paidCount} paid orders in 14 days` },
            { key: "comm", label: "Commission earned", value: money(d.commission), note: "Last 14 days" },
            { key: "left", label: "Credit left", value: money(credit.left), note: `of ${money(credit.limit)} limit`, tone: usedPct > 0.8 ? "warning" : undefined },
          ]}
        />

        {/* Same three columns and gap as the figure cards above, so the third
            card and the right-hand column share one edge. */}
        <div className="grid min-w-0 gap-wide lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-wide lg:col-span-2">
            {/* Every block is an OS dashboard card: title and one aside inside,
                then the body, then an optional footer link. */}
            <Card id="money" title="Follow the money" padded>
              <div className="flex flex-col gap-section">
                <p className="text-base text-muted">
                  Your credit limit is the most you may owe venues plus hold for unpaid orders, before commission. {MARKETPLACE.name} has used {pct(Math.round(usedPct * 10_000))} of {money(credit.limit)}.
                </p>
                <Meter
                  label={`Of ${money(credit.limit)}: ${money(credit.owed)} owed to venues, ${money(credit.held)} held for unpaid orders, ${money(credit.left)} free`}
                  segments={[
                    { value: share(credit.owed), className: "bg-fg" },
                    { value: share(credit.held), className: "bg-ember" },
                  ]}
                />
                <dl className="grid gap-comfortable sm:grid-cols-3">
                  {[
                    { k: "owed", dot: "bg-fg", label: "Owed to venues", v: credit.owed, help: "Collected, less payouts confirmed" },
                    { k: "held", dot: "bg-ember", label: "Reserved for unpaid orders", v: credit.held, help: "Released if they expire" },
                    { k: "free", dot: "bg-strong", label: "Free", v: credit.left, help: "What you can still sell" },
                  ].map((s) => (
                    <div key={s.k} className="flex min-w-0 flex-col gap-inline">
                      <dt className="flex items-center gap-tight text-sm text-muted">
                        <span aria-hidden className={`size-2 shrink-0 rounded-full ${s.dot}`} />
                        {s.label}
                      </dt>
                      <dd className="text-xl font-semibold text-fg">{money(s.v)}</dd>
                      <dd className="text-sm text-muted">{s.help}</dd>
                    </div>
                  ))}
                </dl>
                {latest && latestVenue && (
                  <p className="text-base text-muted">
                    Latest paid order <span className="font-medium text-fg">{latest.number}</span> {money(latest.total)} · you keep <span className="font-medium text-fg">{money(latest.commission)}</span> commission · {latestVenue.name} is owed{" "}
                    <span className="font-medium text-fg">{money(latest.netToVenue)}</span>
                  </p>
                )}
                {usedPct > 0.8 && (
                  <Notice tone="warning" action={{ label: "Go to Settlement", href: "/rails/settlement" }}>
                    At the limit, new orders are refused with <span className="font-mono">CREDIT_LIMIT_EXCEEDED</span>. Pay venues to free credit.
                  </Notice>
                )}
              </div>
            </Card>

            <Card id="sales" title="Sales" aside="Paid, last 14 days" padded>
              <AreaChart points={d.points} fmt={money} fmtAxis={moneyShort} valueLabel="Paid sales" height={240} legend={false} grid="solid" />
            </Card>

            <Card id="latest" title="Latest orders" footer={{ label: "View all sales", href: "/rails/sales" }}>
              <Rows label="Latest orders">
                  {recentOrders.map((o) => (
                    <Row
                      key={o.id}
                      title={o.number}
                      meta={`${venueName(o.venueId)} · ${when(o.placedAt)} (${ago(o.placedAt)})`}
                      trailing={
                        <>
                          <span className="text-base font-medium text-fg">{money(o.total)}</span>
                          <OrderStatusPill status={o.status} />
                        </>
                      }
                      onClick={() => setOpenId(o.id)}
                    />
                  ))}
              </Rows>
            </Card>
          </div>

          <div className="flex min-w-0 flex-col gap-wide">
            {/* One card, the way the OS dashboard lists what needs a person: the
                count in the header, then each item as a row with a round toned
                icon. No boxes and no lines between items. */}
            <Card id="attention" title="Needs attention" aside={d.items.length ? String(d.items.length) : undefined}>
              {d.items.length === 0 ? (
                <p className="px-card pb-section pt-tight text-base text-muted">Nothing needs you right now.</p>
              ) : (
                <AttentionList label="Needs attention">
                  {d.items.map((n) => (
                    <AttentionRow key={n.key} icon={n.Icon} tone={n.tone} toneLabel={TONE_WORD[n.tone]} title={n.title} body={n.body} action={n.action} />
                  ))}
                </AttentionList>
              )}
            </Card>

            <Card id="states" title="Orders right now" aside={`${ORDERS.length} in all`}>
              <Rows label="Orders by state">
                  {[...FLOW, ...OFF_RAMPS].map((s) => (
                    <Row
                      key={s}
                      title={<StatusDot tone={ORDER_STATUS[s].tone}>{ORDER_STATUS[s].label}</StatusDot>}
                      trailing={<span className="text-base font-medium text-fg">{d.counts.get(s) ?? 0}</span>}
                      href={`/rails/sales?status=${s}`}
                      className="[&_a]:min-h-12"
                    />
                  ))}
              </Rows>
            </Card>
          </div>
        </div>
      </div>
      <OrderSheet order={open} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}
