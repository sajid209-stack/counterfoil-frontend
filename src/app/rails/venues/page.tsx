"use client";

import { useMemo, useState } from "react";
import { Store } from "lucide-react";
import { Button, EmptyState, Notice, SegmentedControl, Sheet } from "@/components/ui";
import { FilterSearch } from "@/components/ui/FilterBar";
import { PageShell } from "@/components/ui/PageShell";
import { Initials, KeyValues, Panel, Row, Rows, SectionLink, StatusDot } from "../_components/kit";
import { VENUES, balanceOf, currentRules, resolveCommission, type Catalog, type CommissionRule, type Venue } from "../_lib/data";
import { date, minutes, money, pct } from "../_lib/format";

type Filter = "all" | "live" | "paused";

/** Every catalog at a venue, counted across its locations. */
const catalogsOf = (v: Venue) => v.locations.flatMap((l) => l.catalogs);
const listedCount = (v: Venue) => catalogsOf(v).filter((c) => c.status === "listed").length;

/** Does this venue carry a rate of its own below the venue level? */
const hasCustomRates = (v: Venue) => currentRules().some((r) => (r.scope.kind === "location" || r.scope.kind === "catalog") && r.scope.venueId === v.id);

/** "venue rate", "catalog rate": which rule won, in words. */
const ruleWord = (r: CommissionRule) => (r.scope.kind === "default" ? "default rate" : `${r.scope.kind} rate`);

const StatusOf = ({ v }: { v: Venue }) => <StatusDot tone={v.status === "live" ? "success" : "warning"}>{v.status === "live" ? "Live" : "Paused"}</StatusDot>;

export default function VenuesPage() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return VENUES.filter((v) => (filter === "all" || v.status === filter) && (!needle || v.name.toLowerCase().includes(needle) || v.operator.toLowerCase().includes(needle)));
  }, [q, filter]);

  const open = VENUES.find((v) => v.id === openId) ?? null;
  const reset = () => {
    setQ("");
    setFilter("all");
  };

  return (
    <PageShell title="Venues" description="Venues that list with Turfly. A venue chooses what you may sell and can pause it at any time; a pause applies on your next request.">
      <div className="flex flex-col gap-section">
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

        {rows.length === 0 ? (
          <EmptyState
            icon={<Store size={24} strokeWidth={1.5} />}
            title="No venues match"
            message="Try another name, or show all venues."
            action={
              <Button variant="secondary" size="sm" onClick={reset}>
                Show all venues
              </Button>
            }
          />
        ) : (
          <Panel>
            <Rows label="Venues">
              {rows.map((v) => (
                <Row
                  key={v.id}
                  leading={<Initials name={v.name} />}
                  title={v.name}
                  meta={`${v.operator} · ${listedCount(v)} of ${catalogsOf(v).length} listed · ${pct(resolveCommission(v.id).bps)}${hasCustomRates(v) ? " · custom rates" : ""}${v.payoutAccount ? "" : " · No payout number"}`}
                  trailing={
                    <>
                      <span className="text-base font-medium text-fg">{money(Math.max(0, balanceOf(v.id).owed))}</span>
                      <StatusOf v={v} />
                    </>
                  }
                  onClick={() => setOpenId(v.id)}
                />
              ))}
            </Rows>
          </Panel>
        )}
        <p className="text-sm text-muted">The amount on each row is what you owe the venue now.</p>
      </div>

      <Sheet side open={!!open} onClose={() => setOpenId(null)} title={open?.name ?? "Venue"} closeLabel="Close venue details">
        {open && <VenueDetail venue={open} />}
      </Sheet>
    </PageShell>
  );
}

function Block({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-comfortable">
      <div className="flex items-baseline justify-between gap-tight">
        <h3 className="text-md font-semibold text-fg">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function VenueDetail({ venue: v }: { venue: Venue }) {
  const bal = balanceOf(v.id);
  const anyKeptBack = catalogsOf(v).some((c) => c.slotsKeptBack > 0);
  const venueRule = resolveCommission(v.id);

  return (
    <div className="flex flex-col gap-major px-gutter pb-major pt-section">
      <header className="flex flex-col gap-tight">
        <div className="flex flex-wrap items-center gap-x-section gap-y-inline">
          <StatusOf v={v} />
          {v.depositShare != null && <span className="text-sm text-muted">Buyers may pay {Math.round(v.depositShare * 100)}% up front</span>}
        </div>
        <p className="text-sm text-muted">
          Run by {v.operator} · Registered {date(v.registeredAt)}
        </p>
      </header>

      {v.status === "paused" && <Notice tone="warning">{v.name} paused its listing. Sales are refused until they resume it.</Notice>}

      <Block title="What you may sell">
        {anyKeptBack && <p className="text-sm text-muted">The operator can keep single slots off marketplaces.</p>}
        <div className="flex flex-col gap-section">
          {v.locations.map((l) => (
            <div key={l.id} className="flex flex-col">
              <p className="text-base font-medium text-fg">{l.name}</p>
              <p className="text-sm text-muted">{l.area}</p>
              <ul className="mt-tight flex flex-col divide-y divide-hairline border-t border-hairline">
                {l.catalogs.map((c) => (
                  <CatalogRow key={c.id} catalog={c} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Commission" aside={<SectionLink href="/rails/commission">Open Commission</SectionLink>}>
        <p className="text-sm text-muted">Venue rate {pct(venueRule.bps)}. A location or catalog can have its own.</p>
        <ul className="flex flex-col divide-y divide-hairline border-y border-hairline">
          {v.locations.flatMap((l) =>
            l.catalogs.map((c) => {
              const r = resolveCommission(v.id, l.id, c.id);
              return (
                <li key={c.id} className="flex items-center justify-between gap-comfortable py-comfortable">
                  <span className="min-w-0 truncate text-base">{c.name}</span>
                  <span className="shrink-0 text-base font-medium text-fg">
                    {pct(r.bps)} <span className="font-normal text-muted">· {ruleWord(r)}</span>
                  </span>
                </li>
              );
            }),
          )}
        </ul>
      </Block>

      <Block title="Money" aside={<SectionLink href="/rails/settlement">Open Settlement</SectionLink>}>
        <KeyValues
          items={[
            { key: "col", label: "Collected for them", value: money(bal.collected) },
            { key: "owed", label: "Owed to them", value: money(Math.max(0, bal.owed)) },
            { key: "pend", label: "Payouts waiting for them to confirm", value: money(bal.pendingPayouts) },
            { key: "held", label: "Held for unpaid orders", value: money(bal.held) },
          ]}
        />
      </Block>

      <Block title="Payout account">
        {v.payoutAccount ? (
          <div className="flex flex-col">
            <p className="text-base font-medium text-fg">
              {v.payoutAccount.provider === "bkash" ? "bKash" : v.payoutAccount.provider === "nagad" ? "Nagad" : "Bank"} {v.payoutAccount.number}
            </p>
            <p className="text-sm text-muted">
              {v.payoutAccount.holder} · Saved {date(v.payoutAccount.setAt)}
            </p>
          </div>
        ) : (
          <Notice tone="warning">No payout number saved. You can still pay {v.name} another way and report it in Settlement.</Notice>
        )}
      </Block>
    </div>
  );
}

function CatalogRow({ catalog: c }: { catalog: Catalog }) {
  return (
    <li className="flex flex-col gap-inline py-comfortable">
      <div className="flex items-start justify-between gap-comfortable">
        <div className="min-w-0">
          <p className="text-base text-fg">{c.name}</p>
          <p className="text-sm text-muted">
            {money(c.price)} · {minutes(c.durationMinutes)}
          </p>
        </div>
        <StatusDot tone={c.status === "listed" ? "success" : "neutral"}>{c.status === "listed" ? "Listed" : "Paused"}</StatusDot>
      </div>
      {c.slotsKeptBack > 0 && <p className="text-sm text-muted">{c.slotsKeptBack} slots kept back this week</p>}
    </li>
  );
}
