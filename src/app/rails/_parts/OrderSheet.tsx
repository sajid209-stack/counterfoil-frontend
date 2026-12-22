"use client";

import { useState } from "react";
import { ArrowLeft, Copy, Undo2 } from "lucide-react";
import { ActivityList, Button, ConfirmDialog, FactGrid, Notice, Sheet, StatusPill, useToast, type ActivityItem } from "@/components/ui";
import {
  ORDER_STATUS,
  collectedOn,
  catalogById,
  locationById,
  venueById,
  type RailsOrder,
} from "../_lib/data";
import { date, day, minutes, money, pct, time, when } from "../_lib/format";

/** Shared by Overview, Sales and Customers: one way to name a venue and draw a status. */
export const venueName = (id: string) => venueById(id)?.name ?? "Venue";

export function OrderStatusPill({ status }: { status: RailsOrder["status"] }) {
  const s = ORDER_STATUS[status];
  return <StatusPill tone={s.tone}>{s.label}</StatusPill>;
}

/** "Sat 26 Dec, 5:00 pm · 90 min" without the weekday: the slot, as a person says it. */
export const slotText = (o: RailsOrder) => `${day(o.slot.date)}, ${time(`${o.slot.date}T${o.slot.start}:00+06:00`)}`;

const GATEWAY = { bkash: "bKash", nagad: "Nagad", card: "Card" } as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-comfortable border-t border-hairline px-gutter py-major first:border-t-0">
      <h3 className="text-md font-semibold text-fg">{title}</h3>
      {children}
    </section>
  );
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

  const events: ActivityItem[] = (o?.events ?? []).map((e, i) => ({
    id: `${i}`,
    title: e.text,
    time: when(e.at),
    detail: e.webhook ? (
      <>
        Sent <span className="font-mono">{e.webhook}</span> to your server
      </>
    ) : undefined,
  }));
  if (o && isReported) events.push({ id: "demo-refund", title: "Refund reported. Tickets stopped working, the debt dropped.", time: "Just now", detail: <>Sent <span className="font-mono">order.refunded</span> to your server</> });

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
          <div className="flex flex-col">
            <div className="flex flex-col gap-tight px-gutter pb-major pt-section">
              {back && (
                <button
                  type="button"
                  onClick={back.onBack}
                  className="-ml-inline inline-flex min-h-11 w-fit items-center gap-inline text-sm text-muted hover:text-fg md:min-h-0"
                >
                  <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
                  {back.label}
                </button>
              )}
              <div className="flex flex-wrap items-center gap-tight">
                <StatusPill tone={st.tone}>{st.label}</StatusPill>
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

            <Section title="Money">
              <FactGrid
                columns={2}
                tone="primary"
                facts={[
                  { key: "total", label: "Total", value: money(o.total) },
                  { key: "paid", label: "Paid", value: money(o.paid) },
                  { key: "comm", label: `Commission at ${pct(o.commissionBps)}`, value: money(o.commission) },
                  { key: "net", label: "Net to venue", value: money(o.netToVenue) },
                  { key: "min", label: "Smallest first payment", value: money(o.minSettle) },
                  { key: "ref", label: "Refunded", value: money(isReported ? refund : o.refunded) },
                  { key: "payby", label: "Pay by", value: when(o.payBy), span: 2 },
                ]}
              />
              <p className="text-sm text-muted">The commission rate was fixed when the order was placed. A later rate change never rewrites it.</p>
            </Section>

            <Section title="Slot">
              <FactGrid
                columns={2}
                facts={[
                  { key: "venue", label: "Venue", value: venue?.name },
                  { key: "loc", label: "Location", value: loc ? `${loc.name}, ${loc.area}` : undefined },
                  { key: "cat", label: "Catalog", value: cat?.name },
                  { key: "dur", label: "Duration", value: minutes(o.slot.durationMinutes) },
                  { key: "date", label: "Date", value: date(o.slot.date) },
                  { key: "time", label: "Starts", value: time(`${o.slot.date}T${o.slot.start}:00+06:00`) },
                ]}
              />
            </Section>

            <Section title="Buyer">
              <FactGrid
                columns={2}
                facts={[
                  { key: "name", label: "Name", value: o.buyer.name },
                  { key: "phone", label: "Phone", value: o.buyer.phone },
                ]}
              />
              <p className="text-sm text-muted">Turfly keeps the full record. Venue staff see a name and a masked phone.</p>
            </Section>

            <Section title="Payments">
              {o.payments.length === 0 ? (
                <p className="text-base text-muted">No payment recorded yet.</p>
              ) : (
                <ul className="flex flex-col">
                  {o.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-section gap-y-inline border-b border-hairline py-comfortable first:pt-0 last:border-0 last:pb-0">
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
            </Section>

            <Section title="Tickets">
              {o.tickets.length === 0 ? (
                <p className="text-base text-muted">No tickets yet. They are issued once the first payment is recorded.</p>
              ) : (
                <ul className="flex flex-col">
                  {o.tickets.map((t) => (
                    <li key={t.code} className="flex items-center justify-between gap-section border-b border-hairline py-comfortable first:pt-0 last:border-0 last:pb-0">
                      <span className="font-mono text-base text-fg">{t.code}</span>
                      <StatusPill tone={isReported || t.state === "void" ? "neutral" : t.state === "used" ? "info" : "success"}>
                        {isReported || t.state === "void" ? "Stopped" : t.state === "used" ? "Used" : "Valid"}
                      </StatusPill>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title="Timeline">
              <ActivityList items={events} />
            </Section>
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
