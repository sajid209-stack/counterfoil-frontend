"use client";

import { useState } from "react";
import { ArrowLeft, Copy, Undo2 } from "lucide-react";
import { Button, ConfirmDialog, Notice, Sheet, useToast } from "@/components/ui";
import { StatusDot } from "../_components/kit";
import { ORDER_STATUS, collectedOn, catalogById, locationById, venueById, type RailsOrder } from "../_lib/data";
import { date, day, minutes, money, pct, time, when } from "../_lib/format";

/** Shared by Overview, Sales and Customers: one way to name a venue and draw a status. */
export const venueName = (id: string) => venueById(id)?.name ?? "Venue";

export function OrderStatusPill({ status }: { status: RailsOrder["status"] }) {
  const s = ORDER_STATUS[status];
  return <StatusDot tone={s.tone}>{s.label}</StatusDot>;
}

/** "26 Dec, 5:00 pm": the slot, as a person says it. */
export const slotText = (o: RailsOrder) => `${day(o.slot.date)}, ${time(`${o.slot.date}T${o.slot.start}:00+06:00`)}`;

const GATEWAY = { bkash: "bKash", nagad: "Nagad", card: "Card" } as const;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-comfortable">
      <h3 className="text-md font-semibold text-fg">{title}</h3>
      {children}
    </section>
  );
}

interface TimelineItem {
  id: string;
  title: string;
  time: string;
  detail?: React.ReactNode;
}

/**
 * One order, read end to end. Opens from the sales list, a buyer's record and the
 * overview. Actions are demo state: nothing here calls a server.
 */
export function OrderSheet({ order, onClose, back }: { order: RailsOrder | null; onClose: () => void; back?: { label: string; onBack: () => void } }) {
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [reported, setReported] = useState<string[]>([]);
  const o = order;
  const isReported = !!o && reported.includes(o.id);
  const status = o ? (isReported ? "refunded" : o.status) : "placing";
  const st = ORDER_STATUS[status];
  const venue = o ? venueById(o.venueId) : undefined;
  const loc = o ? locationById(o.locationId) : undefined;
  const cat = o ? catalogById(o.catalogId) : undefined;
  const refund = o ? collectedOn(o) : 0;

  const copy = async () => {
    if (!o) return;
    try {
      await navigator.clipboard.writeText(o.number);
      toast.success(`Copied ${o.number}.`);
    } catch {
      toast.error("Could not copy. Select the number and copy it.");
    }
  };

  const events: TimelineItem[] = (o?.events ?? []).map((e, i) => ({
    id: `${i}`,
    title: e.text,
    time: when(e.at),
    detail: e.webhook ? (
      <>
        Sent <span className="font-mono">{e.webhook}</span> to your server
      </>
    ) : undefined,
  }));
  if (o && isReported)
    events.push({
      id: "demo-refund",
      title: "Refund reported. Tickets stopped working, the debt dropped.",
      time: "Just now",
      detail: (
        <>
          Sent <span className="font-mono">order.refunded</span> to your server
        </>
      ),
    });

  const saleKept = !!o && !isReported && (o.status === "fulfilled" || o.status === "partially_paid");
  const refundedAmt = o ? (isReported ? refund : o.refunded) : 0;
  const receipt: { key: string; label: string; value: React.ReactNode; strong?: boolean }[] = o
    ? [
        { key: "total", label: "Total", value: money(o.total) },
        { key: "paid", label: "Paid", value: isReported || o.status === "refunded" ? <span className="text-muted line-through">{money(o.paid)}</span> : money(o.paid) },
        ...(refundedAmt > 0 ? [{ key: "ref", label: "Refunded to buyer", value: money(refundedAmt) }] : []),
        { key: "comm", label: saleKept ? `Commission kept at ${pct(o.commissionBps)}` : "Commission kept", value: saleKept ? money(o.commission) : <span className="text-muted">No commission</span> },
        { key: "net", label: "Owed to venue", value: saleKept ? money(o.netToVenue) : <span className="text-muted">None</span>, strong: true },
      ]
    : [];

  return (
    <>
      <Sheet
        side
        open={!!o}
        onClose={onClose}
        title={o?.number ?? "Order"}
        closeLabel="Close order"
        className="font-sans"
        footer={
          o && (
            <div className="flex flex-wrap items-center gap-tight">
              <Button variant="secondary" icon={<Copy size={16} strokeWidth={1.5} aria-hidden />} onClick={copy}>
                Copy order number
              </Button>
              {o.status === "fulfilled" && !isReported && (
                <Button variant="secondary" icon={<Undo2 size={16} strokeWidth={1.5} aria-hidden />} onClick={() => setConfirming(true)}>
                  Report a refund
                </Button>
              )}
            </div>
          )
        }
      >
        {o && (
          <div className="flex flex-col gap-major px-gutter pb-major pt-section">
            <div className="flex flex-col gap-tight">
              {back && (
                <button type="button" onClick={back.onBack} className="-ml-inline inline-flex min-h-11 w-fit items-center gap-inline text-sm text-muted hover:text-fg md:min-h-0">
                  <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
                  {back.label}
                </button>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-section gap-y-inline">
                <StatusDot tone={st.tone}>{st.label}</StatusDot>
                <span className="text-sm text-muted">Placed {when(o.placedAt)}</span>
              </div>
              <p className="text-base text-muted">{st.means}</p>
              {o.strandReason === "ACKNOWLEDGEMENT_STUCK" && (
                <Notice tone="danger" title="Don’t refund this yet">
                  The buyer paid, but Rails could not issue tickets. The reason is <span className="font-mono">ACKNOWLEDGEMENT_STUCK</span>, which means Rails is still retrying. Refund only if the
                  status changes to failed.
                </Notice>
              )}
              {o.failReason && <p className="text-base text-fg">{o.failReason}.</p>}
            </div>

            <Block title="Money">
              <dl className="flex flex-col divide-y divide-hairline">
                {receipt.map((r) => (
                  <div key={r.key} className="flex items-baseline justify-between gap-section py-comfortable first:pt-0">
                    <dt className={r.strong ? "text-base font-semibold text-fg" : "text-base text-muted"}>{r.label}</dt>
                    <dd className={r.strong ? "text-base font-semibold text-fg" : "text-base text-fg"}>{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm text-muted">
                The rate was fixed when the order was placed, so a later change never rewrites it.
                {o.status === "awaiting_payment" || o.status === "partially_paid" ? ` Pay by ${when(o.payBy)}.` : ""}
              </p>
            </Block>

            <Block title="Slot">
              <p className="text-base text-fg">
                {venue?.name}
                {loc ? `${loc.name !== venue?.name ? `, ${loc.name}` : ""}, ${loc.area}` : ""}
              </p>
              <p className="text-base text-muted">
                {cat?.name ? `${cat.name} · ` : ""}
                {date(o.slot.date)}, {time(`${o.slot.date}T${o.slot.start}:00+06:00`)} · {minutes(o.slot.durationMinutes)}
              </p>
            </Block>

            <Block title="Buyer">
              <p className="text-base text-fg">
                {o.buyer.name} <span className="text-muted">{o.buyer.phone}</span>
              </p>
              <p className="text-sm text-muted">Turfly keeps the full record. Venue staff see a name and a masked phone.</p>
            </Block>

            <Block title="Payments">
              {o.payments.length === 0 ? (
                <p className="text-base text-muted">No payment recorded yet.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-hairline">
                  {o.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-section gap-y-inline py-comfortable first:pt-0">
                      <div className="flex min-w-0 flex-col gap-inline">
                        <span className="text-base font-medium text-fg">{GATEWAY[p.gateway]}</span>
                        <span className="break-all font-mono text-sm text-muted">{p.reference}</span>
                      </div>
                      <div className="flex flex-col items-end gap-inline">
                        <span className="text-base font-medium text-fg">{money(p.amount)}</span>
                        <span className="text-sm text-muted">{when(p.at)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Block>

            <Block title="Tickets">
              {o.tickets.length === 0 ? (
                <p className="text-base text-muted">No tickets yet. They are issued once the first payment is recorded.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-hairline">
                  {o.tickets.map((t) => (
                    <li key={t.code} className="flex items-center justify-between gap-section py-comfortable first:pt-0">
                      <span className="font-mono text-base text-fg">{t.code}</span>
                      <StatusDot tone={isReported || t.state === "void" ? "neutral" : t.state === "used" ? "info" : "success"}>
                        {isReported || t.state === "void" ? "Stopped" : t.state === "used" ? "Used" : "Valid"}
                      </StatusDot>
                    </li>
                  ))}
                </ul>
              )}
            </Block>

            <Block title="Timeline">
              <ol className="flex flex-col">
                {events.map((e, i) => (
                  <li key={e.id} className="relative flex gap-comfortable pb-section last:pb-0">
                    {i < events.length - 1 && <span aria-hidden className="absolute bottom-0 left-0.5 top-3 w-px bg-hairline" />}
                    <span aria-hidden className="relative mt-2 size-1.5 shrink-0 rounded-full bg-strong" />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-base text-fg">{e.title}</span>
                      <span className="text-sm text-muted">{e.time}</span>
                      {e.detail && <span className="text-sm text-muted">{e.detail}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </Block>
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={confirming && !!o}
        onClose={() => setConfirming(false)}
        title={`Report a refund of ${money(refund)}?`}
        message={`Refund the buyer on your own gateway first. This tells Rails: tickets stop working and the debt drops by ${money(refund)}.`}
        confirmLabel="Report refund"
        destructive
        onConfirm={() => {
          if (o) setReported((r) => [...r, o.id]);
          setConfirming(false);
          toast.success(`Refund reported. Tickets stopped working and ${venue?.name ?? "the venue"}’s balance dropped by ${money(refund)}.`);
        }}
      />
    </>
  );
}
