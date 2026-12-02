"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Check, ChevronDown, History, Search, Users } from "lucide-react";
import { Avatar, Button, Card, Notice, ProductThumb, Sheet, StatStrip, Switch, useToast } from "@/components/ui";
import { AffixInput } from "@/components/ui";
import { cn } from "@/lib/cn";
import { currencySymbol } from "@/lib/region";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useActiveLocation } from "@/lib/activeLocation";
import { counterAction } from "@/lib/permissions";
import { DEMO_STAFF_ID } from "@/lib/session";
import { useApiQuery } from "@/lib/useApi";
import { getStaff, listLocations, listProducts, listRoles, listStaff, type Product, type Staff } from "@/lib/api";
import { patternOf } from "@/lib/sale/selection";
import {
  effectiveGrant,
  setSpotGrant,
  spotGrantChanges,
  useSpotGrantVersion,
  type SpotAction,
} from "@/lib/api/spotGrants";
import { SectionSkeleton } from "../../_components/SettingsKit";

type Mode = "off" | "request" | "direct";
interface State {
  enabled: boolean;
  productIds: "all" | string[];
  maxAmount: number | null;
}
interface Person {
  staff: Staff;
  roleName: string;
  mode: Mode;
  eff: ReturnType<typeof effectiveGrant>;
  /** On, and allowed by the role. */
  on: boolean;
  /** The catalogs it covers right now (empty when off). */
  covered: Set<string>;
}

const stateOf = (p: Person): State => ({ enabled: p.eff.enabled, productIds: p.eff.productIds, maxAmount: p.eff.maxAmount });
const AMOUNT = /^\d{1,7}$/;

/** "Sold by slot" / "Sold by ticket" / "Event", from how the item is booked. */
function soldBy(p: Product): "slot" | "ticket" | "event" {
  if (p.bookingType === "BT-15") return "event";
  const pat = patternOf(p);
  return pat === "resourceSlot" || pat === "flexible" || pat === "provider" || pat === "sessions" ? "slot" : "ticket";
}

/**
 * Who may refund / write off on the spot, without a manager, and for which
 * catalogs. Per person; every change saves at once and is recorded.
 */
export function SpotPermissions({ action }: { action: SpotAction }) {
  const t = useTranslations("settings.refunds.spot");
  const toast = useToast();
  useSpotGrantVersion();

  const locQ = useApiQuery(() => listLocations({ pageSize: 100, filters: { status: "active" } }), []);
  const { id: locationId, pending } = useActiveLocation(locQ.data?.data ?? []);
  const staffQ = useApiQuery(() => listStaff({ pageSize: 200 }), []);
  const rolesQ = useApiQuery(() => listRoles({ pageSize: 200 }), []);
  const prodQ = useApiQuery(() => listProducts({ pageSize: 500 }), []);
  const meQ = useApiQuery(() => getStaff(DEMO_STAFF_ID), []);

  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [historyFor, setHistoryFor] = useState<string | null>(null);

  const who = meQ.data?.name ?? "You";
  const catalogs = useMemo(
    () => (prodQ.data?.data ?? []).filter((p) => p.status === "active" && (!locationId || p.locationIds.includes(locationId))).sort((a, b) => a.name.localeCompare(b.name)),
    [prodQ.data, locationId],
  );
  const allIds = useMemo(() => catalogs.map((c) => c.id), [catalogs]);

  const loading = pending || staffQ.loading || rolesQ.loading || prodQ.loading;
  const roles = rolesQ.data?.data ?? [];

  const people: Person[] = (staffQ.data?.data ?? [])
    .filter((s) => s.status === "active" && (s.workspaceWide || s.locationIds.includes(locationId)))
    .map((s) => {
      const role = roles.find((r) => r.id === s.roleId) ?? null;
      const mode = counterAction(role, action) as Mode;
      const eff = effectiveGrant(s.id, action, mode);
      const on = mode !== "off" && eff.enabled;
      const covered = new Set<string>(on ? (eff.productIds === "all" ? allIds : eff.productIds.filter((i) => allIds.includes(i))) : []);
      return { staff: s, roleName: role?.name ?? "", mode, eff, on, covered };
    })
    .sort((a, b) => Number(b.on) - Number(a.on) || a.staff.name.localeCompare(b.staff.name));

  const onPeople = people.filter((p) => p.on);
  const union = new Set<string>();
  onPeople.forEach((p) => p.covered.forEach((i) => union.add(i)));
  const acting = onPeople.filter((p) => p.covered.size > 0).length;

  const shown = people.filter((p) => {
    const n = q.trim().toLowerCase();
    return !n || p.staff.name.toLowerCase().includes(n) || (p.staff.email ?? "").toLowerCase().includes(n) || p.roleName.toLowerCase().includes(n);
  });

  const save = async (p: Person, next: State, what: string) => {
    const res = await setSpotGrant(p.staff.id, action, next, who, what);
    if (res && "ok" in res && !res.ok) toast.error(t("toastFailed"));
    return res;
  };

  const toggleWhole = async (p: Person, on: boolean) => {
    const before = stateOf(p);
    const list = Array.isArray(before.productIds) && before.productIds.length > 0 ? before.productIds : "all";
    const next: State = on ? { ...before, enabled: true, productIds: list } : { ...before, enabled: false };
    await save(p, next, on ? (list === "all" ? t("auditOnAll") : t("auditOn")) : t("auditOff"));
    if (on) setOpen(p.staff.id);
    toast.success(t(`${on ? "toastOn" : "toastOff"}_${action}`, { name: p.staff.name.split(" ")[0] }), {
      run: () => void setSpotGrant(p.staff.id, action, before, who, t("auditUndo")),
    });
  };

  const toggleCatalog = async (p: Person, c: Product, on: boolean) => {
    const before = stateOf(p);
    const cur = new Set(p.covered);
    if (on) cur.add(c.id);
    else cur.delete(c.id);
    const list = allIds.filter((i) => cur.has(i));
    const turnedOn = !p.on;
    await save(
      p,
      { ...before, enabled: list.length > 0, productIds: list },
      turnedOn ? t("auditOnWith", { name: c.name }) : on ? t("auditAdded", { name: c.name }) : t("auditRemoved", { name: c.name }),
    );
  };

  const setAll = async (p: Person, on: boolean) => {
    const before = stateOf(p);
    await save(p, on ? { ...before, enabled: true, productIds: "all" } : { ...before, enabled: false, productIds: [] }, on ? t("auditOnAll") : t("auditNone"));
    toast.success(t(on ? "toastAllOn" : "toastAllOff", { name: p.staff.name.split(" ")[0] }), {
      run: () => void setSpotGrant(p.staff.id, action, before, who, t("auditUndo")),
    });
  };

  const setCap = async (p: Person, cap: number | null) => {
    await save(p, { ...stateOf(p), maxAmount: cap }, cap === null ? t("auditCapOff") : t("auditCap", { amount: formatMoney(cap) }));
  };

  if (loading) return <SectionSkeleton />;

  return (
    <div className="flex flex-col gap-major pb-hero">
      <Notice tone="info">{t(`notice_${action}`)}</Notice>

      <StatStrip
        columns={3}
        items={[
          { key: "staff", label: t("tileStaff"), value: people.length, context: t("tileStaffHint") },
          { key: "on", label: t(`tileOn_${action}`), value: onPeople.length, context: t("tileOnHint") },
          {
            key: "cat",
            label: t("tileCatalogs"),
            value: union.size,
            context: acting > 0 ? t("tileCatalogsHint", { count: acting }) : t("tileCatalogsNone"),
          },
        ]}
      />

      <Card padding="none">
        <div className="flex flex-col gap-section p-card">
          <h2 className="text-lg font-semibold text-fg">{t("listTitle")}</h2>
          <AffixInput
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label={t("searchPeople")}
            placeholder={t("searchPeople")}
            prefix={<Search size={16} strokeWidth={1.5} aria-hidden />}
          />
        </div>
        {shown.length === 0 ? (
          <p className="flex items-center gap-tight px-card pb-card text-base text-muted">
            <Users size={16} aria-hidden />
            {people.length === 0 ? t("noStaff") : t("noMatchPeople")}
          </p>
        ) : (
          <ul className="divide-y divide-line border-t border-line">
            {shown.map((p) => (
              <PersonRow
                key={p.staff.id}
                p={p}
                action={action}
                catalogs={catalogs}
                expanded={open === p.staff.id}
                onExpand={() => setOpen(open === p.staff.id ? null : p.staff.id)}
                onSwitch={(on) => void toggleWhole(p, on)}
                onCatalog={(c, on) => void toggleCatalog(p, c, on)}
                onAll={(on) => void setAll(p, on)}
                onCap={(cap) => void setCap(p, cap)}
                onHistory={() => setHistoryFor(p.staff.id)}
              />
            ))}
          </ul>
        )}
      </Card>

      <HistorySheet
        action={action}
        person={people.find((p) => p.staff.id === historyFor) ?? null}
        catalogsById={Object.fromEntries(catalogs.map((c) => [c.id, c.name]))}
        onClose={() => setHistoryFor(null)}
      />
    </div>
  );
}

function PersonRow({
  p,
  action,
  catalogs,
  expanded,
  onExpand,
  onSwitch,
  onCatalog,
  onAll,
  onCap,
  onHistory,
}: {
  p: Person;
  action: SpotAction;
  catalogs: Product[];
  expanded: boolean;
  onExpand: () => void;
  onSwitch: (on: boolean) => void;
  onCatalog: (c: Product, on: boolean) => void;
  onAll: (on: boolean) => void;
  onCap: (cap: number | null) => void;
  onHistory: () => void;
}) {
  const t = useTranslations("settings.refunds.spot");
  const [cq, setCq] = useState("");
  const first = p.staff.name.split(" ")[0];
  const locked = p.mode === "off";
  const total = catalogs.length;
  const k = p.covered.size;
  const all = total > 0 && k === total;

  let sub: React.ReactNode;
  if (locked) {
    sub = (
      <Link href="/settings/roles" className="text-brand-foreground underline underline-offset-4">
        {t(`roleOff_${action}`)}
      </Link>
    );
  } else if (!p.on) {
    sub = t("asksManager");
  } else {
    const count = all ? t("subAll") : k === 0 ? t("subNone") : t("subCount", { on: k, total });
    const by =
      p.eff.source === "role"
        ? t("fromRole")
        : p.eff.changedBy
          ? t("turnedOnBy", { who: p.eff.changedBy, when: formatDateTime(p.eff.changedAt) })
          : null;
    sub = by ? `${count} · ${by}` : count;
  }

  const pill = p.on ? (
    <span className="inline-flex shrink-0 items-center rounded-full border border-success-line bg-success-wash px-tight py-inline text-xs font-medium text-success">
      {t(`pill_${action}`)}
    </span>
  ) : null;

  const shownCatalogs = catalogs.filter((c) => !cq.trim() || c.name.toLowerCase().includes(cq.trim().toLowerCase()));

  return (
    <li className={cn("border-s-[3px] border-transparent transition-colors duration-quick", expanded && "border-ember bg-ember-wash")}>
      <div className="flex items-center gap-comfortable px-card py-comfortable">
        <button
          type="button"
          onClick={locked ? undefined : onExpand}
          disabled={locked}
          aria-expanded={locked ? undefined : expanded}
          aria-label={locked ? undefined : t(expanded ? "collapse" : "expand", { name: p.staff.name })}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-comfortable text-start disabled:cursor-default"
        >
          <Avatar name={p.staff.name} size={40} soft />
          <span className="flex min-w-0 flex-col gap-inline">
            <span className="truncate text-base font-semibold text-fg">
              {p.staff.name}
              {p.roleName && <span className="ms-tight font-normal text-muted">· {p.roleName}</span>}
            </span>
            {!locked && <span className="text-sm text-muted">{sub}</span>}
            <span className="md:hidden">{pill}</span>
          </span>
        </button>
        <span className="hidden md:inline-flex">{pill}</span>
        {!locked && (
          <button
            type="button"
            onClick={onExpand}
            tabIndex={-1}
            aria-hidden
            className="hidden size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-subtle md:inline-flex"
          >
            <ChevronDown size={18} strokeWidth={1.75} className={cn("transition-transform duration-quick", expanded && "rotate-180")} />
          </button>
        )}
        <Switch checked={p.on} disabled={locked} onChange={onSwitch} aria-label={t(`switchLabel_${action}`, { name: p.staff.name })} />
      </div>
      {locked && <p className="px-card pb-comfortable ps-[calc(theme(spacing.card)+52px)] text-sm text-muted md:-mt-tight">{sub}</p>}

      {expanded && !locked && (
        <div className="flex flex-col gap-section px-card pb-card">
          <div className="flex flex-wrap items-center justify-between gap-tight">
            <div className="w-full sm:max-w-xs">
              <AffixInput
                type="search"
                value={cq}
                onChange={(e) => setCq(e.target.value)}
                aria-label={t("searchCatalogs")}
                placeholder={t("searchCatalogs")}
                prefix={<Search size={16} strokeWidth={1.5} aria-hidden />}
              />
            </div>
            <button
              type="button"
              onClick={onHistory}
              className="inline-flex min-h-11 items-center gap-tight text-sm font-medium text-brand-foreground underline-offset-4 hover:underline md:min-h-9"
            >
              <History size={16} strokeWidth={1.75} aria-hidden />
              {t("history")}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-tight">
            <p className="flex flex-wrap items-center gap-tight text-base font-semibold text-fg">
              {t(`panelTitle_${action}`, { name: first })}
              <span className="rounded-full bg-subtle px-tight py-inline text-xs font-medium text-muted ring-1 ring-inset ring-line">
                {t("countOf", { on: k, total })}
              </span>
            </p>
            <Button variant="secondary" size="sm" onClick={() => onAll(!all)} disabled={total === 0}>
              {all ? t("turnAllOff") : t("turnAllOn")}
            </Button>
          </div>

          <CapRow key={p.eff.maxAmount ?? "none"} action={action} value={p.eff.maxAmount} personId={p.staff.id} onSave={onCap} />

          {total === 0 ? (
            <p className="text-sm text-muted">{t("noCatalogs")}</p>
          ) : shownCatalogs.length === 0 ? (
            <p className="text-sm text-muted">{t("noMatchCatalogs")}</p>
          ) : (
            <ul className="grid grid-cols-1 gap-tight sm:grid-cols-2 xl:grid-cols-4">
              {shownCatalogs.map((c) => (
                <CatalogCard key={c.id} c={c} on={p.covered.has(c.id)} onChange={(on) => onCatalog(c, on)} />
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

function CatalogCard({ c, on, onChange }: { c: Product; on: boolean; onChange: (on: boolean) => void }) {
  const t = useTranslations("settings.refunds.spot");
  return (
    <li
      onClick={() => onChange(!on)}
      className={cn(
        "grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-comfortable gap-y-tight rounded-card border p-comfortable transition-colors duration-quick sm:grid-cols-[minmax(0,1fr)_auto]",
        on ? "border-success-line bg-success-wash" : "border-line bg-card hover:bg-subtle",
      )}
    >
      <span className="sm:col-start-1 sm:row-start-1">
        {on ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xs border border-success-line bg-card text-success" aria-hidden>
            <Check size={20} strokeWidth={2} />
          </span>
        ) : (
          <ProductThumb name={c.name} bookingType={c.bookingType} size="chip" />
        )}
      </span>
      <span className="flex min-w-0 flex-col sm:col-span-2 sm:row-start-2">
        <span className="line-clamp-2 text-base font-medium leading-snug text-fg">{c.name}</span>
        <span className="text-sm text-muted">{t(`sold_${soldBy(c)}`)}</span>
      </span>
      <span onClick={(e) => e.stopPropagation()} className="sm:col-start-2 sm:row-start-1">
        <Switch checked={on} onChange={onChange} aria-label={c.name} />
      </span>
    </li>
  );
}

function CapRow({
  action,
  value,
  personId,
  onSave,
}: {
  action: SpotAction;
  value: number | null;
  personId: string;
  onSave: (cap: number | null) => void;
}) {
  const t = useTranslations("settings.refunds.spot");
  const [text, setText] = useState(value === null ? "" : String(value / 100));
  const [err, setErr] = useState(false);
  const id = `cap-${personId}`;
  const commit = () => {
    const v = text.trim();
    if (v === "") {
      setErr(false);
      if (value !== null) onSave(null);
      return;
    }
    if (!AMOUNT.test(v)) {
      setErr(true);
      return;
    }
    setErr(false);
    if (Number(v) * 100 !== value) onSave(Number(v) * 100);
  };
  return (
    <div className="flex flex-col gap-inline rounded-inner border border-line bg-card p-comfortable">
      <div className="flex flex-wrap items-center gap-tight">
        <label htmlFor={id} className="text-base font-medium text-fg">
          {t("capUpTo")}
        </label>
        <div className="w-36">
          <AffixInput
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            inputMode="numeric"
            invalid={err}
            suffix={currencySymbol()}
            aria-label={t(`capLabel_${action}`)}
            inputClassName="tabular-nums"
          />
        </div>
        <span className="text-base text-fg">{t(`capPer_${action}`)}</span>
      </div>
      <p className={cn("text-sm", err ? "text-danger" : "text-muted")}>{err ? t("capInvalid") : t("capHint")}</p>
    </div>
  );
}

function HistorySheet({
  action,
  person,
  catalogsById,
  onClose,
}: {
  action: SpotAction;
  person: Person | null;
  catalogsById: Record<string, string>;
  onClose: () => void;
}) {
  void catalogsById;
  const t = useTranslations("settings.refunds.spot");
  const p = person;
  const rows = p ? spotGrantChanges(p.staff.id, action) : [];
  return (
    <Sheet open={!!person} onClose={onClose} title={t("historyTitle", { name: p?.staff.name ?? "" })} closeLabel={t("close")} side>
      <div className="p-card">
        {rows.length === 0 ? (
          <p className="text-base text-muted">{t("historyEmpty")}</p>
        ) : (
          <ol className="flex flex-col divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-col gap-inline py-comfortable">
                <span className="text-base font-medium text-fg">{r.what}</span>
                <span className="text-sm text-muted">{t("historyBy", { who: r.who, when: formatDateTime(r.at) })}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Sheet>
  );
}
