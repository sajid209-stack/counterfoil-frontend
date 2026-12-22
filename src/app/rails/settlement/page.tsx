"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { ActionMenu, Button, DataTable, FormField, Modal, Notice, PageShell, useToast, type Column } from "@/components/ui";
import { Figures, Initials, Panel, Row, Rows, Section, StatusDot } from "../_components/kit";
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
  const router = useRouter();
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
    {
      key: "venue",
      header: "Venue",
      render: (b) => (
        <div className="flex flex-col">
          <span className="whitespace-nowrap font-medium text-fg">{NAME(b.venueId)}</span>
          <span className="whitespace-nowrap text-sm text-muted">
            {money(b.commission)} commission{b.held ? ` · ${money(b.held)} held for unpaid orders` : ""}
          </span>
        </div>
      ),
    },
    { key: "collected", header: "Collected", align: "right", render: (b) => money(b.collected) },
    { key: "confirmed", header: "Paid out", align: "right", render: (b) => money(b.confirmedPayouts) },
    { key: "pending", header: "Pending", align: "right", render: (b) => (b.pendingPayouts ? money(b.pendingPayouts) : <span className="text-muted">None</span>) },
    { key: "owed", header: "Owed", align: "right", render: (b) => <span className="font-semibold text-fg">{money(b.owed)}</span> },
    {
      key: "act",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      render: (b) => (
        <ActionMenu
          label={`Actions for ${NAME(b.venueId)}`}
          items={[
            { key: "report", label: "Report a payout", onSelect: () => openForm(b.venueId), disabled: b.owed <= 0, hint: b.owed <= 0 ? "Nothing is owed" : undefined },
            { key: "venue", label: "Open venue", onSelect: () => router.push("/rails/venues") },
          ]}
        />
      ),
    },
  ];

  const history = useMemo(() => [...payouts].sort((a, b) => b.paidOn.localeCompare(a.paidOn) || b.reportedAt.localeCompare(a.reportedAt)), [payouts]);

  return (
    <PageShell title="Settlement" description="What you owe each venue, and the payouts that settle it.">
      <div className="flex flex-col gap-wide">
        <Figures
          items={[
            { key: "owed", label: "Owed to venues", value: money(owedTotal), note: "Collected, less payouts confirmed" },
            { key: "pending", label: "Pending payouts", value: money(pendingTotal), note: pendingCount ? `${pendingCount} waiting for the venue` : "Nothing waiting" },
            { key: "held", label: "Held for unpaid orders", value: money(credit.held), note: "Counts against your credit" },
            { key: "month", label: "Confirmed this month", value: money(confirmedMonth), note: "December 2026" },
          ]}
        />

        <Section
          id="owe"
          title="What you owe each venue"
          description="What you collected for each venue, less the payouts it confirmed. Commission is not off it yet: your monthly statement settles that. A payout you report is pending, and not off your balance until the venue confirms it."
        >
          <DataTable
            columns={owedCols}
            rows={rows}
            getRowId={(b) => b.venueId}
            minWidth="48rem"
            cardVariant="list"
            height="page"
            renderCard={(b) => (
              <div className="flex flex-col gap-0.5">
                <div className="flex items-baseline justify-between gap-section">
                  <span className="text-base font-medium text-fg">{NAME(b.venueId)}</span>
                  <span className="text-base font-semibold text-fg">{money(b.owed)}</span>
                </div>
                <p className="text-sm text-muted">
                  Collected {money(b.collected)} · paid out {money(b.confirmedPayouts)}
                  {b.pendingPayouts ? ` · pending ${money(b.pendingPayouts)}` : ""}
                </p>
                <p className="text-sm text-muted">
                  {money(b.commission)} commission comes off on the statement{b.held ? ` · ${money(b.held)} held for unpaid orders` : ""}
                </p>
                {b.owed > 0 && (
                  <button
                    type="button"
                    onClick={() => openForm(b.venueId)}
                    className="-mb-tight inline-flex min-h-11 items-center gap-inline self-start text-sm font-medium text-fg transition-colors duration-quick hover:text-brand-foreground"
                  >
                    Report a payout
                    <ChevronRight size={14} strokeWidth={1.75} aria-hidden />
                  </button>
                )}
              </div>
            )}
          />
        </Section>

        <Section
          id="payouts"
          title="Payouts"
          aside={<Button size="sm" onClick={() => openForm(rows.find((r) => r.owed > 0)?.venueId ?? VENUES[0].id)}>Report a payout</Button>}
        >
          <Panel>
            <Rows label="Payouts">
              {history.map((p) => (
                <li key={p.id} className="flex min-w-0 flex-col gap-tight px-card py-comfortable">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-baseline justify-between gap-section">
                      <span className="min-w-0 text-base font-medium text-fg">{NAME(p.venueId)}</span>
                      <span className="shrink-0 text-base font-medium text-fg">{money(p.amount)}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-section">
                      <span className="shrink-0 sm:order-last">
                        <StatusDot tone={PILL[p.status].tone}>{PILL[p.status].label}</StatusDot>
                      </span>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm text-muted">
                          {date(p.paidOn)} · {p.toNumber ?? "Elsewhere"} · by {p.reportedBy}
                        </span>
                        <span className="break-all font-mono text-sm text-muted">{p.reference}</span>
                      </div>
                    </div>
                  </div>
                  {p.status === "disputed" && (
                    <div className="flex flex-wrap items-center justify-between gap-section">
                      {p.disputeReason && <span className="min-w-0 text-sm text-muted">“{p.disputeReason}”</span>}
                      <Button size="sm" variant="secondary" onClick={() => openForm(p.venueId)}>
                        Report a corrected payout
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </Rows>
          </Panel>
        </Section>

        <div className="grid min-w-0 items-start gap-wide lg:grid-cols-3">
          <Section id="where" title="Where you pay each venue" className="lg:col-span-2">
            <Panel>
              <Rows label="Payout destinations">
                {VENUES.map((v) => (
                  <Row
                    key={v.id}
                    leading={<Initials name={v.name} />}
                    title={v.name}
                    meta={v.payoutAccount ? `${PROVIDER[v.payoutAccount.provider]} ${v.payoutAccount.number} · ${v.payoutAccount.holder}` : "Ask the venue to set one in Counterfoil."}
                    trailing={v.payoutAccount ? undefined : <StatusDot tone="warning">No payout number yet</StatusDot>}
                  />
                ))}
              </Rows>
            </Panel>
          </Section>

          <Section id="statements" title="Monthly statements" aside={<StatusDot tone="neutral">{MARKETPLACE.statementsOn ? "On" : "Not switched on yet"}</StatusDot>}>
            <p className="text-base text-muted">
              Monthly statements are built but not switched on in production yet. When they are, each one takes your commission off what you owe and a <span className="font-mono">statement.issued</span> webhook tells your
              server.
            </p>
            <p className="text-sm text-muted">
              Until then, commission you have earned is shown on{" "}
              <Link href="/rails/sales" className="text-fg underline underline-offset-2">
                Sales
              </Link>{" "}
              and stays inside the amounts above.
            </p>
          </Section>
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
