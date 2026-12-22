"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Store } from "lucide-react";
import { Button, DataTable, EmptyState, Notice, SegmentedControl, Sheet, StatusPill } from "@/components/ui";
import type { Column } from "@/components/ui";
import { FilterSearch } from "@/components/ui/FilterBar";
import { PageShell, PageToolbar } from "@/components/ui/PageShell";
import {
  VENUES,
  balanceOf,
  currentRules,
  resolveCommission,
  type Catalog,
  type CommissionRule,
  type Venue,
} from "../_lib/data";
import { date, minutes, money, pct } from "../_lib/format";

type Filter = "all" | "live" | "paused";

/** Every catalog at a venue, counted across its locations. */
const catalogsOf = (v: Venue) => v.locations.flatMap((l) => l.catalogs);
const listedCount = (v: Venue) => catalogsOf(v).filter((c) => c.status === "listed").length;

/** Does this venue carry a rate of its own below the venue level? */
const hasCustomRates = (v: Venue) =>
  currentRules().some((r) => (r.scope.kind === "location" || r.scope.kind === "catalog") && r.scope.venueId === v.id);

/** "venue rate", "catalog rate": which rule won, in words. */
const ruleWord = (r: CommissionRule) =>
  r.scope.kind === "default" ? "default rate" : `${r.scope.kind} rate`;

export default function VenuesPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return VENUES.filter(
      (v) =>
        (filter === "all" || v.status === filter) &&
        (!needle || v.name.toLowerCase().includes(needle) || v.operator.toLowerCase().includes(needle)),
    );
  }, [q, filter]);

  const open = VENUES.find((v) => v.id === openId) ?? null;
  const reset = () => {
    setQ("");
    setFilter("all");
  };

  const columns: Column<Venue>[] = [
    {
      key: "name",
      header: "Venue",
      render: (v) => (
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-base font-medium">{v.name}</span>
          <span className="truncate text-sm text-muted">Run by {v.operator}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (v) => <StatusPill tone={v.status === "live" ? "success" : "warning"}>{v.status === "live" ? "Live" : "Paused"}</StatusPill>,
    },
    {
      key: "listings",
      header: "Listings",
      render: (v) => {
        const total = catalogsOf(v).length;
        return <span className="text-sm">{listedCount(v)} of {total} catalogs listed</span>;
      },
    },
    {
      key: "commission",
      header: "Commission",
      render: (v) => (
        <span className="flex flex-col">
          <span className="text-base font-medium">{pct(resolveCommission(v.id).bps)}</span>
          {hasCustomRates(v) && <span className="text-sm text-muted">Custom rates inside</span>}
        </span>
      ),
    },
    {
      key: "owed",
      header: "Owed",
      align: "right",
      render: (v) => <span className="font-medium">{money(Math.max(0, balanceOf(v.id).owed))}</span>,
    },
    {
      key: "payout",
      header: "Payout number",
      render: (v) =>
        v.payoutAccount ? (
          <span className="text-sm">{v.payoutAccount.number}</span>
        ) : (
          <StatusPill tone="warning">Not set</StatusPill>
        ),
    },
    { key: "registered", header: "Registered", render: (v) => <span className="text-sm text-muted">{date(v.registeredAt)}</span> },
  ];

  return (
    <PageShell
      title="Venues"
      description="Venues that list with Turfly. A venue chooses what you may sell and can pause it at any time; a pause applies on your next request."
    >
      <PageToolbar className="mb-section">
        <div className="flex flex-wrap items-center gap-tight">
          <FilterSearch value={q} onChange={setQ} placeholder="Search venues or operators" />
          <SegmentedControl
            size="sm"
            tone="neutral"
            aria-label="Filter venues by status"
            value={filter}
            onChange={(v) => setFilter(v as Filter)}
            options={[
              { value: "all", label: "All" },
              { value: "live", label: "Live" },
              { value: "paused", label: "Paused" },
            ]}
          />
        </div>
      </PageToolbar>

      <DataTable
        columns={columns}
        rows={rows}
        getRowId={(v) => v.id}
        onRowClick={(v) => setOpenId(v.id)}
        isSelected={(v) => v.id === openId}
        minWidth="880px"
        renderCard={(v) => (
          <div className="flex flex-col gap-inline py-tight">
            <div className="flex items-start justify-between gap-tight">
              <div className="min-w-0">
                <p className="text-base font-medium">{v.name}</p>
                <p className="text-sm text-muted">Run by {v.operator}</p>
              </div>
              <StatusPill tone={v.status === "live" ? "success" : "warning"}>{v.status === "live" ? "Live" : "Paused"}</StatusPill>
            </div>
            <p className="text-sm">{listedCount(v)} of {catalogsOf(v).length} catalogs listed · Commission {pct(resolveCommission(v.id).bps)}{hasCustomRates(v) ? ", custom rates inside" : ""}</p>
            <p className="text-sm text-muted">
              Owed <span className="font-medium text-fg">{money(Math.max(0, balanceOf(v.id).owed))}</span> · Payout {v.payoutAccount ? v.payoutAccount.number : "not set"}
            </p>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={<Store size={24} strokeWidth={1.5} />}
            title="No venues match"
            message="Try another name, or show all venues."
            action={<Button variant="secondary" size="sm" onClick={reset}>Show all venues</Button>}
          />
        }
      />

      <Sheet side open={!!open} onClose={() => setOpenId(null)} title={open?.name ?? "Venue"} closeLabel="Close venue details">
        {open && <VenueDetail venue={open} />}
      </Sheet>
    </PageShell>
  );
}

function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-tight flex items-baseline justify-between gap-tight">
      <h3 className="text-md font-semibold">{children}</h3>
      {aside}
    </div>
  );
}

function VenueDetail({ venue: v }: { venue: Venue }) {
  const bal = balanceOf(v.id);
  const anyKeptBack = catalogsOf(v).some((c) => c.slotsKeptBack > 0);
  const venueRule = resolveCommission(v.id);

  return (
    <div className="flex flex-col gap-major px-card pb-card pt-section">
      <header className="flex flex-col gap-tight">
        <div className="flex flex-wrap items-center gap-tight">
          <StatusPill tone={v.status === "live" ? "success" : "warning"}>{v.status === "live" ? "Live" : "Paused"}</StatusPill>
          {v.depositShare != null && <StatusPill tone="neutral">Buyers may pay {Math.round(v.depositShare * 100)}% up front</StatusPill>}
        </div>
        <p className="text-sm text-muted">Run by {v.operator} · Registered {date(v.registeredAt)}</p>
      </header>

      {v.status === "paused" && (
        <Notice tone="warning">{v.name} paused its listing. Sales are refused until they resume it.</Notice>
      )}

      <section>
        <SectionTitle>What you may sell</SectionTitle>
        {anyKeptBack && <p className="mb-comfortable text-sm text-muted">The operator can keep single slots off marketplaces.</p>}
        <div className="flex flex-col gap-comfortable">
          {v.locations.map((l) => (
            <div key={l.id} className="rounded-card border border-line">
              <div className="border-b border-hairline px-comfortable py-tight">
                <p className="text-base font-medium">{l.name}</p>
                <p className="text-sm text-muted">{l.area}</p>
              </div>
              <ul>
                {l.catalogs.map((c) => (
                  <CatalogRow key={c.id} catalog={c} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle aside={<Link href="/rails/commission" className="inline-flex items-center gap-inline text-sm font-medium text-brand-foreground hover:underline">Open Commission <ChevronRight size={14} aria-hidden /></Link>}>
          Commission
        </SectionTitle>
        <p className="mb-comfortable text-sm text-muted">
          Venue rate {pct(venueRule.bps)}. A location or catalog can have its own.
        </p>
        <ul className="divide-y divide-hairline rounded-card border border-line">
          {v.locations.flatMap((l) =>
            l.catalogs.map((c) => {
              const r = resolveCommission(v.id, l.id, c.id);
              return (
                <li key={c.id} className="flex items-center justify-between gap-comfortable px-comfortable py-tight">
                  <span className="min-w-0 truncate text-sm">{c.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-inline text-sm font-medium">
                    {pct(r.bps)} · {ruleWord(r)}
                  </span>
                </li>
              );
            }),
          )}
        </ul>
      </section>

      <section>
        <SectionTitle aside={<Link href="/rails/settlement" className="inline-flex items-center gap-inline text-sm font-medium text-brand-foreground hover:underline">Open Settlement <ChevronRight size={14} aria-hidden /></Link>}>
          Money
        </SectionTitle>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-hairline">
          {[
            ["Collected for them", money(bal.collected)],
            ["Owed to them", money(Math.max(0, bal.owed))],
            ["Payouts waiting for them to confirm", money(bal.pendingPayouts)],
            ["Held for unpaid orders", money(bal.held)],
          ].map(([k, val]) => (
            <div key={k} className="bg-card p-comfortable">
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="mt-inline text-md font-semibold">{val}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <SectionTitle>Payout account</SectionTitle>
        {v.payoutAccount ? (
          <div className="rounded-card border border-line p-comfortable">
            <p className="text-base font-medium">
              {v.payoutAccount.provider === "bkash" ? "bKash" : v.payoutAccount.provider === "nagad" ? "Nagad" : "Bank"} {v.payoutAccount.number}
            </p>
            <p className="text-sm text-muted">{v.payoutAccount.holder} · Saved {date(v.payoutAccount.setAt)}</p>
          </div>
        ) : (
          <Notice tone="warning">No payout number saved. You can still pay {v.name} another way and report it in Settlement.</Notice>
        )}
      </section>
    </div>
  );
}

function CatalogRow({ catalog: c }: { catalog: Catalog }) {
  return (
    <li className="flex flex-col gap-inline border-b border-hairline px-comfortable py-tight last:border-0">
      <div className="flex items-start justify-between gap-comfortable">
        <div className="min-w-0">
          <p className="text-sm font-medium">{c.name}</p>
          <p className="text-sm text-muted">{money(c.price)} · {minutes(c.durationMinutes)}</p>
        </div>
        <StatusPill tone={c.status === "listed" ? "success" : "neutral"}>{c.status === "listed" ? "Listed" : "Paused"}</StatusPill>
      </div>
      {c.slotsKeptBack > 0 && (
        <p className="text-sm text-muted">{c.slotsKeptBack} slots kept back this week</p>
      )}
    </li>
  );
}
