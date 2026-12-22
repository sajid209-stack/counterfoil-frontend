"use client";

import { useMemo, useState } from "react";
import { Check, Info } from "lucide-react";
import { Button, Card, ConfirmDialog, DataTable, FormField, Notice, Select, TimelineCard, useToast } from "@/components/ui";
import type { ActivityItem, Column } from "@/components/ui";
import { PageShell } from "@/components/ui/PageShell";
import { cn } from "@/lib/cn";
import {
  COMMISSION_RULES,
  RAILS_NOW,
  VENUES,
  commissionOn,
  resolveCommission,
  scopeLabel,
  type CommissionRule,
  type CommissionScope,
} from "../_lib/data";
import { date, money, pct } from "../_lib/format";

const NOW_ISO = new Date(RAILS_NOW).toISOString();
const ME = "You";

/** Two scopes are the same place when they point at the same thing. */
const sameScope = (a: CommissionScope, b: CommissionScope) =>
  a.kind === b.kind &&
  (a.kind === "default" ||
    (a.kind === "venue" && b.kind === "venue" && a.venueId === b.venueId) ||
    (a.kind === "location" && b.kind === "location" && a.locationId === b.locationId) ||
    (a.kind === "catalog" && b.kind === "catalog" && a.catalogId === b.catalogId));

const live = (rules: CommissionRule[]) => rules.filter((r) => !r.endedAt);
const ruleWord = (r: CommissionRule) => (r.scope.kind === "default" ? "the default rate" : `the ${r.scope.kind} rate`);

/** "12.5" → 1250 bps, or null when it is not a number from 0 to 50. */
function parseRate(text: string): number | null {
  const n = Number(text.trim().replace("%", ""));
  if (!text.trim() || !Number.isFinite(n) || n < 0 || n > 50) return null;
  return Math.round(n * 100);
}

export default function CommissionPage() {
  const toast = useToast();
  const [rules, setRules] = useState<CommissionRule[]>(() => [...COMMISSION_RULES]);
  const [clearing, setClearing] = useState<CommissionRule | null>(null);
  const current = useMemo(() => live(rules), [rules]);

  /** End whatever sits at this scope, then add the new rule. Returns what it replaced. */
  const apply = (scope: CommissionScope, bps: number, reason: string): CommissionRule | undefined => {
    const replaced = current.find((r) => sameScope(r.scope, scope));
    setRules((all) => [
      ...all.map((r) => (r === replaced ? { ...r, endedAt: NOW_ISO } : r)),
      { id: `cr_new_${all.length}`, scope, bps, reason, setBy: ME, setAt: NOW_ISO },
    ]);
    return replaced;
  };

  const clear = (r: CommissionRule) => {
    setRules((all) => all.map((x) => (x === r ? { ...x, endedAt: NOW_ISO } : x)));
    setClearing(null);
    toast.success(`Rate cleared. Sales of ${scopeLabel(r.scope)} use the rate above it now.`);
  };

  const fallbackFor = (r: CommissionRule) => {
    const without = current.filter((x) => x !== r);
    const s = r.scope;
    if (s.kind === "default") return r;
    const locationId = s.kind === "venue" ? undefined : s.locationId;
    const catalogId = s.kind === "catalog" ? s.catalogId : undefined;
    return resolveCommission(s.venueId, locationId, catalogId, without);
  };

  const defaultRule = current.find((r) => r.scope.kind === "default")!;

  return (
    <PageShell
      title="Commission"
      description="The rate Turfly keeps on each sale. Set it for everyone, for a venue, for one location or for one catalog."
    >
      <div className="flex flex-col gap-major">
        <Notice tone="neutral" icon={<Info size={18} strokeWidth={1.75} />}>
          The most specific rate wins: a catalog&rsquo;s rate, then its location&rsquo;s, then the venue&rsquo;s, then your default. A change applies to new sales at once and the venue is emailed. Sales already made keep their rate.
        </Notice>

        <div className="grid grid-cols-1 items-start gap-section lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <Resolver rules={current} />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <DefaultCard
              rule={defaultRule}
              onSave={(bps, reason) => {
                apply({ kind: "default" }, bps, reason);
                toast.success(`Default changed to ${pct(bps)}. New sales use it now; venues are emailed.`);
              }}
            />
          </div>
        </div>

        <SetRate
          rules={current}
          onSave={(scope, bps, reason) => {
            const replaced = apply(scope, bps, reason);
            toast.success(
              `${pct(bps)} set for ${scopeLabel(scope)}.${replaced ? ` It replaced ${pct(replaced.bps)}.` : ""} New sales use it now; the venue is emailed.`,
            );
          }}
        />

        <RatesInForce rules={current} onClear={setClearing} />
        <History rules={rules} />
      </div>

      <ConfirmDialog
        open={!!clearing}
        onClose={() => setClearing(null)}
        onConfirm={() => clearing && clear(clearing)}
        title="Clear this rate?"
        message={
          clearing
            ? (() => {
                const f = fallbackFor(clearing);
                return `Sales of ${scopeLabel(clearing.scope)} will use ${pct(f.bps)} (${ruleWord(f)}) from now on. Sales already made keep their rate.`;
              })()
            : undefined
        }
        confirmLabel="Clear rate"
      />
    </PageShell>
  );
}

/* ------------------------------------------------------------ which rate applies */

function Resolver({ rules }: { rules: CommissionRule[] }) {
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [locId, setLocId] = useState("");
  const [catId, setCatId] = useState("");

  const venue = VENUES.find((v) => v.id === venueId)!;
  const location = venue.locations.find((l) => l.id === locId) ?? venue.locations[0];
  const catalog = location.catalogs.find((c) => c.id === catId) ?? location.catalogs[0];

  const winner = resolveCommission(venue.id, location.id, catalog.id, rules);
  const at = (f: (r: CommissionRule) => boolean) => rules.find(f);
  const steps = [
    { key: "catalog", label: "Catalog", name: catalog.name, rule: at((r) => r.scope.kind === "catalog" && r.scope.catalogId === catalog.id) },
    { key: "location", label: "Location", name: location.name, rule: at((r) => r.scope.kind === "location" && r.scope.locationId === location.id) },
    { key: "venue", label: "Venue", name: venue.name, rule: at((r) => r.scope.kind === "venue" && r.scope.venueId === venue.id) },
    { key: "default", label: "Default", name: "Everyone", rule: at((r) => r.scope.kind === "default") },
  ];
  const cut = commissionOn(catalog.price, winner.bps);

  return (
    <Card as="section" title="Which rate applies?" className="h-full">
      <p className="mb-section text-sm text-muted">Pick a catalog to see which rule sets its rate.</p>
      <div className="grid grid-cols-1 gap-comfortable sm:grid-cols-3">
        <FormField
          variant="select"
          label="Venue"
          value={venue.id}
          options={VENUES.map((v) => ({ value: v.id, label: v.name }))}
          onChange={(e) => {
            setVenueId(e.target.value);
            setLocId("");
            setCatId("");
          }}
        />
        <FormField
          variant="select"
          label="Location"
          value={location.id}
          options={venue.locations.map((l) => ({ value: l.id, label: l.name }))}
          onChange={(e) => {
            setLocId(e.target.value);
            setCatId("");
          }}
        />
        <FormField
          variant="select"
          label="Catalog"
          value={catalog.id}
          options={location.catalogs.map((c) => ({ value: c.id, label: c.name }))}
          onChange={(e) => setCatId(e.target.value)}
        />
      </div>

      <ol className="mt-section flex flex-col gap-tight" aria-label="Rates from most to least specific">
        {steps.map((s) => {
          const wins = s.rule?.id === winner.id;
          return (
            <li
              key={s.key}
              aria-current={wins ? "true" : undefined}
              className={cn(
                "flex items-center gap-comfortable rounded-card border px-comfortable py-tight",
                wins ? "border-fg bg-card ring-1 ring-fg" : "border-line bg-subtle",
              )}
            >
              <span
                aria-hidden
                className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", wins ? "bg-fg text-inverse-fg" : "border border-line bg-card")}
              >
                {wins && <Check size={14} strokeWidth={2.5} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm", wins ? "font-semibold text-fg" : "text-muted")}>
                  {s.label}
                  <span className="font-normal text-muted"> · {s.name}</span>
                </p>
                {s.rule && <p className="truncate text-xs text-muted">{s.rule.reason}</p>}
              </div>
              <div className="shrink-0 text-right">
                {s.rule ? (
                  <p className={cn("text-md", wins ? "font-semibold" : "text-muted")}>{pct(s.rule.bps)}</p>
                ) : (
                  <p className="text-sm text-muted">No rate set</p>
                )}
                {wins && <p className="text-xs font-medium text-fg">This one applies</p>}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-section rounded-card bg-subtle px-comfortable py-comfortable text-base">
        On a <strong className="font-semibold">{money(catalog.price)}</strong> booking you keep{" "}
        <strong className="font-semibold">{money(cut)}</strong>; {venue.name} is owed{" "}
        <strong className="font-semibold">{money(catalog.price - cut)}</strong>.
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------ default rate */

function DefaultCard({ rule, onSave }: { rule: CommissionRule; onSave: (bps: number, reason: string) => void }) {
  const [rate, setRate] = useState("");
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const bps = parseRate(rate);
  const rateError = tried && bps == null ? "Enter a rate from 0 to 50." : undefined;
  const reasonError = tried && !reason.trim() ? "Say why the rate is changing." : undefined;

  return (
    <Card as="section" title="Default rate" className="h-full">
      <p className="text-3xl font-semibold tracking-figure">{pct(rule.bps)}</p>
      <p className="mt-inline text-sm text-muted">
        Used for any venue, location or catalog without a rate of its own. Set by {rule.setBy}, {date(rule.setAt)}.
      </p>
      <form
        noValidate
        className="mt-section flex flex-col gap-comfortable border-t border-hairline pt-section"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (bps == null || !reason.trim()) return;
          onSave(bps, reason.trim());
          setRate("");
          setReason("");
          setTried(false);
        }}
      >
        <FormField label="New default rate" variant="number" suffix="%" step="0.1" min={0} max={50} value={rate} onChange={(e) => setRate(e.target.value)} error={rateError} help="From 0 to 50." />
        <FormField label="Reason" placeholder="Agreed in the new partner contract" value={reason} onChange={(e) => setReason(e.target.value)} error={reasonError} />
        <Button type="submit" variant="secondary" className="self-start">Change default</Button>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------ set a rate */

function SetRate({ rules, onSave }: { rules: CommissionRule[]; onSave: (scope: CommissionScope, bps: number, reason: string) => void }) {
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [target, setTarget] = useState("venue");
  const [rate, setRate] = useState("");
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);

  const venue = VENUES.find((v) => v.id === venueId)!;
  const targets = [
    { value: "venue", label: "Everything from this venue", group: "Whole venue" },
    ...venue.locations.map((l) => ({ value: `loc:${l.id}`, label: l.name, group: "One location" })),
    ...venue.locations.flatMap((l) =>
      l.catalogs.map((c) => ({
        value: `cat:${c.id}`,
        label: c.name,
        note: venue.locations.length > 1 ? l.name : undefined,
        group: "One catalog",
      })),
    ),
  ];
  const chosen = targets.some((t) => t.value === target) ? target : "venue";

  const scope: CommissionScope = (() => {
    if (chosen.startsWith("loc:")) return { kind: "location", venueId, locationId: chosen.slice(4) };
    if (chosen.startsWith("cat:")) {
      const catalogId = chosen.slice(4);
      const locationId = venue.locations.find((l) => l.catalogs.some((c) => c.id === catalogId))!.id;
      return { kind: "catalog", venueId, locationId, catalogId };
    }
    return { kind: "venue", venueId };
  })();
  const existing = rules.find((r) => sameScope(r.scope, scope));

  const bps = parseRate(rate);
  const rateError = tried && bps == null ? "Enter a rate from 0 to 50." : undefined;
  const reasonError = tried && !reason.trim() ? "Say why you are setting this rate." : undefined;

  return (
    <Card as="section" title="Set a rate">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (bps == null || !reason.trim()) return;
          onSave(scope, bps, reason.trim());
          setRate("");
          setReason("");
          setTried(false);
        }}
      >
        <div className="grid grid-cols-1 gap-comfortable sm:grid-cols-2 lg:grid-cols-4">
          <FormField variant="select" label="Venue" value={venueId} options={VENUES.map((v) => ({ value: v.id, label: v.name }))} onChange={(e) => { setVenueId(e.target.value); setTarget("venue"); }} />
          <div className="flex flex-col gap-tight">
            <label htmlFor="rate-applies" className="text-sm font-medium">Applies to</label>
            <Select id="rate-applies" value={chosen} onChange={setTarget} options={targets} />
          </div>
          <FormField label="Rate" variant="number" suffix="%" step="0.1" min={0} max={50} value={rate} onChange={(e) => setRate(e.target.value)} error={rateError} />
          <FormField label="Reason" placeholder="Signed agreement, 8%" value={reason} onChange={(e) => setReason(e.target.value)} error={reasonError} />
        </div>
        <div className="mt-section flex flex-wrap items-center gap-comfortable">
          <Button type="submit">Set rate</Button>
          <p className="min-w-0 flex-1 text-sm text-muted">
            {existing
              ? `This replaces the current ${pct(existing.bps)} rate for ${scopeLabel(scope)}. The old rule moves to History.`
              : `${scopeLabel(scope)} has no rate of its own yet. It uses ${pct(resolveCommission(venueId, scope.kind === "venue" ? undefined : scope.locationId, scope.kind === "catalog" ? scope.catalogId : undefined, rules).bps)} today.`}
          </p>
        </div>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------ rates in force */

function RatesInForce({ rules, onClear }: { rules: CommissionRule[]; onClear: (r: CommissionRule) => void }) {
  const rows = useMemo(() => {
    const order = { default: 0, venue: 1, location: 2, catalog: 3 } as const;
    return [...rules].sort((a, b) => order[a.scope.kind] - order[b.scope.kind] || scopeLabel(a.scope).localeCompare(scopeLabel(b.scope)));
  }, [rules]);

  const columns: Column<CommissionRule>[] = [
    { key: "scope", header: "Scope", render: (r) => <span className="font-medium">{scopeLabel(r.scope)}</span> },
    { key: "rate", header: "Rate", render: (r) => <span className="text-md font-semibold">{pct(r.bps)}</span> },
    { key: "reason", header: "Reason", render: (r) => <span className="text-sm text-muted">{r.reason}</span> },
    { key: "by", header: "Set by", render: (r) => <span className="text-sm">{r.setBy}</span> },
    { key: "since", header: "Since", render: (r) => <span className="text-sm text-muted">{date(r.setAt)}</span> },
    {
      key: "action",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      render: (r) =>
        r.scope.kind === "default" ? null : (
          <Button size="sm" variant="tertiary" aria-label={`Clear the rate for ${scopeLabel(r.scope)}`} onClick={() => onClear(r)}>
            Clear
          </Button>
        ),
    },
  ];

  return (
    <section aria-labelledby="in-force">
      <h2 id="in-force" className="mb-tight text-md font-semibold">Rates in force</h2>
      <DataTable columns={columns} rows={rows} getRowId={(r) => r.id} minWidth="760px"
        renderCard={(r) => (
          <div className="flex flex-col gap-inline py-tight">
            <div className="flex items-start justify-between gap-tight">
              <p className="min-w-0 text-base font-medium">{scopeLabel(r.scope)}</p>
              <p className="shrink-0 text-md font-semibold">{pct(r.bps)}</p>
            </div>
            <p className="text-sm text-muted">{r.reason}</p>
            <div className="flex items-center justify-between gap-tight">
              <p className="text-sm text-muted">Set by {r.setBy}, {date(r.setAt)}</p>
              {r.scope.kind !== "default" && (
                <Button size="sm" variant="tertiary" aria-label={`Clear the rate for ${scopeLabel(r.scope)}`} onClick={() => onClear(r)}>Clear</Button>
              )}
            </div>
          </div>
        )}
      />
    </section>
  );
}

/* ------------------------------------------------------------ history */

function History({ rules }: { rules: CommissionRule[] }) {
  const items: ActivityItem[] = useMemo(() => {
    const ended = rules.filter((r) => r.endedAt);
    const entries: { at: string; item: ActivityItem }[] = [];
    for (const r of ended) {
      const next = rules.find((x) => x !== r && sameScope(x.scope, r.scope) && x.setAt === r.endedAt);
      entries.push({
        at: r.endedAt!,
        item: {
          id: `end_${r.id}`,
          title: `${pct(r.bps)} for ${scopeLabel(r.scope)} ended`,
          time: date(r.endedAt!),
          detail: `${r.reason}. Set by ${r.setBy}, ${date(r.setAt)}. ${next ? `Replaced by ${pct(next.bps)}.` : "Cleared."}`,
        },
      });
    }
    for (const r of rules.filter((x) => x.id.startsWith("cr_new_"))) {
      const prev = rules.find((x) => x !== r && x.endedAt === r.setAt && sameScope(x.scope, r.scope));
      entries.push({
        at: r.setAt,
        item: {
          id: `set_${r.id}`,
          title: `${pct(r.bps)} set for ${scopeLabel(r.scope)}`,
          time: "This session",
          detail: `${r.reason}. Set by ${r.setBy}${prev ? `; replaced ${pct(prev.bps)}` : ""}.`,
        },
      });
    }
    return entries.sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((e) => e.item);
  }, [rules]);

  return <TimelineCard title="History" description="Rates that ended, and changes made in this session. Newest first." items={items} empty="No rate has changed yet." />;
}
