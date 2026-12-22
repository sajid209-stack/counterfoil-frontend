"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button, Card, DataTable, FormField, Modal, Notice, PageShell, StatStrip, StatusPill, useToast, type Column } from "@/components/ui";
import { MARKETPLACE, PAYOUTS, RAILS_NOW, VENUES, balanceOf, creditUsed, venueById, type Payout, type PayoutStatus, type Venue, type VenueBalance } from "../_lib/data";
import { date, money } from "../_lib/format";

const TODAY = "2026-12-22";
const PROVIDER = { bkash: "bKash", nagad: "Nagad", bank: "Bank" } as const;
const NAME = (id: string) => venueById(id)?.name ?? "Venue";
const PILL: Record<PayoutStatus, { tone: "warning" | "success" | "danger"; label: string }> = {
  pending: { tone: "warning", label: "Waiting for the venue" },
  confirmed: { tone: "success", label: "Confirmed" },
  disputed: { tone: "danger", label: "Disputed" },
};

interface Draft {
  venueId: string;
  to: string;
  amount: string;
  paidOn: string;
  reference: string;
  note: string;
}
const SOMEWHERE = "elsewhere";

export default function Page() {
  const toast = useToast();
  const [payouts, setPayouts] = useState<Payout[]>(PAYOUTS);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});

  /* Balances come from the seeded ledger; a payout reported here is pending, so it moves
     "Pending" and nothing else, which is exactly how the real service treats it. */
  const rows = useMemo(
    () =>
      VENUES.map((v) => {
        const b = balanceOf(v.id);
        const pending = payouts.filter((p) => p.venueId === v.id && p.status === "pending").reduce((s, p) => s + p.amount, 0);
        return { ...b, pendingPayouts: pending } as VenueBalance;
      }),
    [payouts],
  );
  const credit = creditUsed();
  const owedTotal = rows.reduce((s, b) => s + Math.max(0, b.owed), 0);
  const pendingTotal = rows.reduce((s, b) => s + b.pendingPayouts, 0);
  const pendingCount = payouts.filter((p) => p.status === "pending").length;
  const confirmedMonth = payouts.filter((p) => p.status === "confirmed" && p.paidOn.startsWith("2026-12")).reduce((s, p) => s + p.amount, 0);

  const openForm = (venueId: string) => {
    const v = venueById(venueId);
    const owed = Math.max(0, rows.find((r) => r.venueId === venueId)?.owed ?? 0);
    setErrors({});
    setDraft({ venueId, to: v?.payoutAccount ? "saved" : SOMEWHERE, amount: owed ? String(owed / 100) : "", paidOn: TODAY, reference: "", note: "" });
  };
  const patch = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const draftVenue: Venue | undefined = draft ? venueById(draft.venueId) : undefined;
  const draftOwed = draft ? Math.max(0, rows.find((r) => r.venueId === draft.venueId)?.owed ?? 0) : 0;

  const submit = () => {
    if (!draft || !draftVenue) return;
    const e: Partial<Record<keyof Draft, string>> = {};
    const amount = Math.round(Number(draft.amount) * 100);
    if (!draft.amount.trim() || !Number.isFinite(amount) || amount <= 0) e.amount = "Enter an amount above ৳0.";
    else if (amount > draftOwed) e.amount = draftOwed > 0 ? `That is more than the ${money(draftOwed)} you owe ${draftVenue.name}. Enter ${money(draftOwed)} or less.` : `You owe ${draftVenue.name} nothing right now, so there is nothing to pay out.`;
    if (!draft.paidOn) e.paidOn = "Choose the day you paid.";
    if (!draft.reference.trim()) e.reference = "Add the bKash, bank or receipt reference so the venue can find it.";
    setErrors(e);
    if (Object.keys(e).length) return;
    const next: Payout = {
      id: `po_new_${payouts.length + 1}`,
      venueId: draft.venueId,
      amount,
      paidOn: draft.paidOn,
      reference: draft.reference.trim(),
      note: draft.note.trim() || undefined,
      toNumber: draft.to === "saved" ? (draftVenue.payoutAccount?.number ?? null) : null,
      status: "pending",
      reportedAt: new Date(RAILS_NOW).toISOString(),
      reportedBy: "You",
    };
    setPayouts((p) => [next, ...p]);
    setDraft(null);
    toast.success(`Payout reported. It counts once ${draftVenue.name} confirms it.`);
  };

  const owedCols: Column<VenueBalance>[] = [
    { key: "venue", header: "Venue", render: (b) => <span className="whitespace-nowrap font-medium text-fg">{NAME(b.venueId)}</span> },
    { key: "collected", header: "Collected", align: "right", render: (b) => money(b.collected) },
    { key: "commission", header: "Commission", align: "right", render: (b) => <span className="text-muted">{money(b.commission)}</span> },
    { key: "confirmed", header: "Confirmed payouts", align: "right", render: (b) => money(b.confirmedPayouts) },
    { key: "pending", header: "Pending", align: "right", render: (b) => (b.pendingPayouts ? money(b.pendingPayouts) : <span className="text-muted">–</span>) },
    { key: "owed", header: "Owed", align: "right", render: (b) => <span className="font-semibold text-fg">{money(b.owed)}</span> },
    { key: "held", header: "Held for unpaid orders", align: "right", render: (b) => (b.held ? money(b.held) : <span className="text-muted">–</span>) },
    {
      key: "act",
      header: <span className="sr-only">Action</span>,
      align: "right",
      render: (b) => (
        <Button size="sm" variant="secondary" disabled={b.owed <= 0} onClick={() => openForm(b.venueId)}>
          Report payout
        </Button>
      ),
    },
  ];

  const history = useMemo(() => [...payouts].sort((a, b) => b.paidOn.localeCompare(a.paidOn) || b.reportedAt.localeCompare(a.reportedAt)), [payouts]);
  const histCols: Column<Payout>[] = [
    { key: "paidOn", header: "Paid on", render: (p) => <span className="whitespace-nowrap">{date(p.paidOn)}</span> },
    { key: "venue", header: "Venue", render: (p) => <span className="whitespace-nowrap">{NAME(p.venueId)}</span> },
    { key: "amount", header: "Amount", align: "right", render: (p) => <span className="font-medium text-fg">{money(p.amount)}</span> },
    { key: "ref", header: "Reference", mono: true, render: (p) => <span className="whitespace-nowrap">{p.reference}</span> },
    { key: "to", header: "To", render: (p) => (p.toNumber ? <span>{p.toNumber}</span> : <span className="text-muted">Elsewhere</span>) },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <div className="flex max-w-xs flex-col items-start gap-inline">
          <StatusPill className="whitespace-nowrap" tone={PILL[p.status].tone}>{PILL[p.status].label}</StatusPill>
          {p.status === "disputed" && p.disputeReason && <span className="text-sm text-muted">“{p.disputeReason}”</span>}
        </div>
      ),
    },
    { key: "by", header: "Reported by", render: (p) => <span className="whitespace-nowrap">{p.reportedBy}</span> },
    {
      key: "act",
      header: <span className="sr-only">Action</span>,
      align: "right",
      render: (p) =>
        p.status === "disputed" ? (
          <Button size="sm" variant="secondary" className="whitespace-nowrap" onClick={() => openForm(p.venueId)}>
            Report a corrected payout
          </Button>
        ) : null,
    },
  ];

  return (
    <PageShell title="Settlement" description="What you owe each venue, and the payouts that settle it.">
      <div className="flex flex-col gap-wide">
        <StatStrip
          items={[
            { key: "owed", label: "Owed to venues", value: money(owedTotal), context: "Collected, less payouts confirmed" },
            { key: "pending", label: "Pending payouts", value: money(pendingTotal), context: pendingCount ? `${pendingCount} waiting for the venue` : "Nothing waiting" },
            { key: "held", label: "Held for unpaid orders", value: money(credit.held), context: "Counts against your credit" },
            { key: "month", label: "Confirmed this month", value: money(confirmedMonth), context: "December 2026" },
          ]}
        />

        <section className="flex flex-col gap-section" aria-labelledby="owe-h">
          <div className="flex flex-col gap-inline">
            <h2 id="owe-h" className="text-lg font-semibold text-fg">
              What you owe each venue
            </h2>
            <p className="max-w-3xl text-base text-muted">
              What you collected for each venue, less the payouts it confirmed. Commission is not off it yet: your monthly statement settles that. A payout you report is pending, and not off your balance until the venue
              confirms it.
            </p>
          </div>
          <DataTable
            columns={owedCols}
            rows={rows}
            getRowId={(b) => b.venueId}
            minWidth="64rem"
            renderCard={(b) => (
              <div className="flex flex-col gap-comfortable">
                <div className="flex items-baseline justify-between gap-section">
                  <span className="text-base font-medium text-fg">{NAME(b.venueId)}</span>
                  <span className="text-base font-semibold text-fg">Owed {money(b.owed)}</span>
                </div>
                <p className="text-sm text-muted">Collected {money(b.collected)} · confirmed payouts {money(b.confirmedPayouts)}{b.pendingPayouts ? ` · pending ${money(b.pendingPayouts)}` : ""}</p>
                <p className="text-sm text-muted">Commission {money(b.commission)} comes off on the statement{b.held ? ` · ${money(b.held)} held for unpaid orders` : ""}</p>
                <Button size="sm" variant="secondary" disabled={b.owed <= 0} onClick={() => openForm(b.venueId)}>Report payout</Button>
              </div>
            )}
          />
        </section>

        <section className="flex flex-col gap-section" aria-labelledby="hist-h">
          <div className="flex flex-wrap items-end justify-between gap-section">
            <h2 id="hist-h" className="text-lg font-semibold text-fg">
              Payouts
            </h2>
            <Button onClick={() => openForm(rows.find((r) => r.owed > 0)?.venueId ?? VENUES[0].id)}>Report a payout</Button>
          </div>
          <DataTable
            columns={histCols}
            rows={history}
            getRowId={(p) => p.id}
            minWidth="72rem"
            renderCard={(p) => (
              <div className="flex flex-col gap-tight">
                <div className="flex items-baseline justify-between gap-section">
                  <span className="text-base font-medium text-fg">{NAME(p.venueId)}</span>
                  <span className="text-base font-semibold text-fg">{money(p.amount)}</span>
                </div>
                <p className="text-sm text-muted">{date(p.paidOn)} · {p.toNumber ?? "Elsewhere"} · by {p.reportedBy}</p>
                <p className="break-all font-mono text-sm text-muted">{p.reference}</p>
                <div><StatusPill tone={PILL[p.status].tone}>{PILL[p.status].label}</StatusPill></div>
                {p.status === "disputed" && p.disputeReason && <p className="text-sm text-muted">“{p.disputeReason}”</p>}
                {p.status === "disputed" && <Button size="sm" variant="secondary" onClick={() => openForm(p.venueId)}>Report a corrected payout</Button>}
              </div>
            )}
          />
        </section>

        <div className="grid min-w-0 items-start gap-wide lg:grid-cols-2">
          <Card title="Where you pay each venue" as="section">
            <ul className="flex flex-col">
              {VENUES.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center justify-between gap-x-section gap-y-inline border-b border-hairline py-comfortable first:pt-0 last:border-0 last:pb-0">
                  <div className="flex min-w-0 flex-col gap-inline">
                    <span className="text-base font-medium text-fg">{v.name}</span>
                    {v.payoutAccount ? (
                      <span className="text-sm text-muted">
                        {v.payoutAccount.holder} · Set by the venue in Counterfoil
                      </span>
                    ) : (
                      <span className="text-sm text-muted">Ask the venue to set one in Counterfoil.</span>
                    )}
                  </div>
                  {v.payoutAccount ? (
                    <span className="text-base text-fg">
                      {PROVIDER[v.payoutAccount.provider]} {v.payoutAccount.number}
                    </span>
                  ) : (
                    <StatusPill tone="warning">No payout number yet</StatusPill>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Monthly statements" as="section" actions={<StatusPill tone="neutral">{MARKETPLACE.statementsOn ? "On" : "Not switched on yet"}</StatusPill>}>
            <p className="text-base text-muted">
              Monthly statements are built but not switched on in production yet. When they are, each one takes your commission off what you owe and a <span className="font-mono">statement.issued</span> webhook tells
              your server.
            </p>
            <p className="mt-comfortable text-sm text-muted">
              Until then, commission you have earned is shown on <Link href="/rails/sales" className="text-brand-foreground underline underline-offset-2">Sales</Link> and stays inside the amounts above.
            </p>
          </Card>
        </div>
      </div>

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title="Report a payout"
        description="Tell Rails you paid a venue. It stays pending until the venue confirms it."
        footer={
          <div className="flex flex-wrap justify-end gap-tight">
            <Button variant="secondary" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button onClick={submit}>Report payout</Button>
          </div>
        }
      >
        {draft && draftVenue && (
          <div className="flex flex-col gap-section">
            <FormField
              label="Venue"
              variant="select"
              value={draft.venueId}
              options={VENUES.map((v) => ({ value: v.id, label: v.name, note: `Owed ${money(Math.max(0, rows.find((r) => r.venueId === v.id)?.owed ?? 0))}` }))}
              onChange={(e) => {
                const v = venueById(e.target.value);
                const owed = Math.max(0, rows.find((r) => r.venueId === e.target.value)?.owed ?? 0);
                setErrors({});
                patch({ venueId: e.target.value, to: v?.payoutAccount ? "saved" : SOMEWHERE, amount: owed ? String(owed / 100) : "" });
              }}
            />
            {!draftVenue.payoutAccount && (
              <Notice tone="warning">{draftVenue.name} has no payout number yet. Ask them to set one in Counterfoil, so this payout records where it went.</Notice>
            )}
            <FormField
              label="Paid to"
              variant="select"
              value={draftVenue.payoutAccount ? draft.to : SOMEWHERE}
              options={[
                ...(draftVenue.payoutAccount ? [{ value: "saved", label: `${PROVIDER[draftVenue.payoutAccount.provider]} ${draftVenue.payoutAccount.number}`, note: draftVenue.payoutAccount.holder }] : []),
                { value: SOMEWHERE, label: "Somewhere else" },
              ]}
              onChange={(e) => patch({ to: e.target.value })}
            />
            <div className="grid gap-section sm:grid-cols-2">
              <FormField
                label="Amount"
                variant="number"
                prefix="৳"
                value={draft.amount}
                min={0}
                step="0.01"
                inputMode="decimal"
                error={errors.amount}
                help={draftOwed > 0 ? `You owe ${draftVenue.name} ${money(draftOwed)}.` : undefined}
                onChange={(e) => patch({ amount: e.target.value })}
              />
              <FormField label="Paid on" variant="date" value={draft.paidOn} max={TODAY} error={errors.paidOn} onChange={(e) => patch({ paidOn: e.target.value })} />
            </div>
            <FormField
              label="Reference"
              required
              placeholder="BKASH-TRX-…"
              value={draft.reference}
              error={errors.reference}
              help="The transaction or receipt number the venue will see."
              onChange={(e) => patch({ reference: e.target.value })}
            />
            <FormField label="Note" variant="textarea" rows={2} value={draft.note} help="Optional. For the venue." onChange={(e) => patch({ note: e.target.value })} />
          </div>
        )}
      </Modal>
    </PageShell>
  );
}
