"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, CircleCheck, Search, TriangleAlert } from "lucide-react";
import { Button, Checkbox, Chip, ChoiceCard, FormField, Notice, SegmentedControl, Select, Sheet, StatusPill, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDay, formatMoney } from "@/lib/format";
import { listRoles } from "@/lib/api";
import { useApiQuery } from "@/lib/useApi";
import { counterAction } from "@/lib/permissions";
import { peekRefundPolicy } from "@/lib/api/refundPolicy";
import {
  WRITE_OFF_CATEGORIES,
  officeNeedsSecondApproval,
  outstandingBalances,
  useWriteOffVersion,
  writeOffBalances,
  type OfficeWriteOffResult,
  type OutstandingBalance,
} from "@/lib/api/writeOffRequests";
import { getStaff } from "@/lib/api";
import { DEMO_STAFF_ID } from "@/lib/session";
import type { WriteOffCategory } from "@/lib/api";
import { AmountField, parseTaka, takaText, useWho } from "../../refunds/_components/kit";

const NOTE_MAX = 300;
type Step = 1 | 2 | 3 | 4;
type QuickFilter = "d30" | "d90" | "u500" | "o5000";
type Sort = "oldest" | "largest";

/** The signed-in person's write-off mode, from their role. */
function useMyMode() {
  const me = useApiQuery(() => getStaff(DEMO_STAFF_ID), []);
  const roles = useApiQuery(() => listRoles({ pageSize: 100 }), []);
  const role = roles.data?.data.find((r) => r.id === me.data?.roleId);
  return counterAction(role, "writeOff");
}

/**
 * New write-off — the office starts one, or clears many small balances at once.
 *
 * Three steps in a wide drawer: pick the balances, say how much and why, review
 * and confirm. Nothing moves until the last button; the result screen then says,
 * per sale, what happened. Mount it only while it is wanted so each opening
 * starts fresh (`{open && <NewWriteOff … />}`).
 */
export function NewWriteOff({
  locationId,
  initialOrderId,
  onClose,
  onOpenRequest,
  onViewWrittenOff,
}: {
  locationId: string | undefined;
  /** Pre-select this sale and begin at step 2 (from an order page). */
  initialOrderId?: string | null;
  onClose: () => void;
  /** Open a waiting counter request instead of writing the balance off here. */
  onOpenRequest: (id: string) => void;
  onViewWrittenOff: () => void;
}) {
  const t = useTranslations("requests");
  const tw = useTranslations("requests.writeOffs");
  const tn = useTranslations("requests.writeOffs.new");
  const toast = useToast();
  const who = useWho();
  const mode = useMyMode();
  const version = useWriteOffVersion();

  const balances = useMemo(
    () => outstandingBalances(locationId),
    // `version` is not read inside, but a write-off changes the answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locationId, version],
  );

  const start = initialOrderId ? balances.find((b) => b.orderId === initialOrderId && !b.pending) : undefined;
  const [step, setStep] = useState<Step>(start ? 2 : 1);
  const [selected, setSelected] = useState<string[]>(start ? [start.orderId] : []);
  const [search, setSearch] = useState("");
  const [quick, setQuick] = useState<QuickFilter[]>([]);
  const [sort, setSort] = useState<Sort>("oldest");
  const [howMuch, setHowMuch] = useState<"all" | "part">("all");
  const [partText, setPartText] = useState("");
  const [category, setCategory] = useState<WriteOffCategory | "">("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; category?: string; note?: string }>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<OfficeWriteOffResult | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  /* The sales being written off stay as they were while it runs: each one leaves
     the outstanding list the moment it is done, and the review must not empty. */
  const [locked, setLocked] = useState<OutstandingBalance[] | null>(null);
  const livePicked = useMemo(() => balances.filter((b) => selected.includes(b.orderId)), [balances, selected]);
  const picked = locked ?? livePicked;
  const single = picked.length === 1 ? picked[0] : null;
  const partMinor = parseTaka(partText);
  const amountOf = (b: OutstandingBalance): number => (single && howMuch === "part" && Number.isFinite(partMinor) ? Math.round(partMinor) : b.owed);
  const total = picked.reduce((s, b) => s + amountOf(b), 0);
  const limit = peekRefundPolicy().officeSecondApprovalAbove;

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const list = balances.filter((b) => {
      if (needle && ![b.customerName, b.reference, b.productName].filter(Boolean).join(" ").toLowerCase().includes(needle)) return false;
      if (quick.includes("d30") && b.ageDays < 30) return false;
      if (quick.includes("d90") && b.ageDays < 90) return false;
      if (quick.includes("u500") && b.owed >= 50000) return false;
      if (quick.includes("o5000") && b.owed <= 500000) return false;
      return true;
    });
    return sort === "largest" ? [...list].sort((a, b) => b.owed - a.owed) : list;
  }, [balances, search, quick, sort]);

  const selectable = visible.filter((b) => !b.pending);
  const allOn = selectable.length > 0 && selectable.every((b) => selected.includes(b.orderId));
  const someOn = selectable.some((b) => selected.includes(b.orderId));
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () =>
    setSelected((s) => (allOn ? s.filter((id) => !selectable.some((b) => b.orderId === id)) : [...new Set([...s, ...selectable.map((b) => b.orderId)])]));
  const toggleQuick = (q: QuickFilter) => setQuick((c) => (c.includes(q) ? c.filter((x) => x !== q) : [...c, q]));

  const age = (b: OutstandingBalance) => (b.ageDays > 0 ? tn("age.days", { n: b.ageDays }) : b.ageDays === 0 ? tn("age.today") : tn("age.future", { n: -b.ageDays }));
  const sales = (n: number) => tn("sales", { count: n });

  const needsSecond = (b: OutstandingBalance) => officeNeedsSecondApproval(amountOf(b), mode);
  const nowTotal = picked.filter((b) => !needsSecond(b)).reduce((s, b) => s + amountOf(b), 0);
  const laterTotal = total - nowTotal;
  const categoryLabel = category ? tw(`categories.${category}`) : "";

  const goReview = () => {
    const next: typeof errors = {};
    if (single && howMuch === "part") {
      if (!Number.isFinite(partMinor) || partMinor <= 0) next.amount = tw("approve.amountNeed");
      else if (partMinor > single.owed) next.amount = tw("approve.amountOverOwed", { owed: formatMoney(single.owed) });
    }
    if (!category) next.category = tn("errCategory");
    if (!note.trim()) next.note = tn("errNote");
    setErrors(next);
    if (next.amount) document.getElementById("wo-new-amount")?.focus();
    else if (next.category) document.getElementById("wo-new-categories")?.focus();
    else if (next.note) document.getElementById("wo-new-note")?.focus();
    if (Object.keys(next).length === 0) setStep(3);
  };

  const submit = async () => {
    if (!category || busy) return;
    setBusy(true);
    setLocked(picked);
    const res = await writeOffBalances({
      items: picked.map((b) => ({ orderId: b.orderId, amount: amountOf(b) })),
      category,
      note: note.trim(),
      who,
      mode,
    });
    setBusy(false);
    setResult(res);
    setStep(4);
    const parts = [
      res.written.length ? tn("result.written", { count: res.written.length }) : "",
      res.sentForApproval.length ? tn("result.sent", { count: res.sentForApproval.length }) : "",
    ].filter(Boolean);
    if (parts.length) toast.success(parts.join(" · "));
    else toast.error(tn("result.noneDone"));
  };

  const submitLabel =
    nowTotal > 0 && laterTotal > 0
      ? tn("submitBoth", { now: formatMoney(nowTotal), later: formatMoney(laterTotal) })
      : nowTotal > 0
        ? tn("submitNow", { amount: formatMoney(nowTotal) })
        : tn("submitLater", { amount: formatMoney(laterTotal) });

  const limitLine =
    mode === "off"
      ? tn("limit.off")
      : mode === "request"
        ? tn("limit.request")
        : limit == null
          ? tn("limit.any")
          : tn("limit.direct", { amount: formatMoney(limit) });

  /* ── The step indicator ─────────────────────────────────────────────── */
  const labels = [tn("steps.choose"), tn("steps.why"), tn("steps.review")];
  const indicator = step < 4 && (
    <ol className="flex items-center gap-tight border-b border-hairline px-card py-comfortable" aria-label={tn("stepsLabel")}>
      {labels.map((label, i) => {
        const n = (i + 1) as Step;
        const done = n < step;
        const current = n === step;
        return (
          <li key={label} aria-current={current ? "step" : undefined} className={cn("flex min-w-0 items-center gap-tight", current ? "flex-[2]" : "flex-none sm:flex-1")}>
            <span
              aria-hidden
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular-nums",
                current ? "border-ember-solid bg-ember-solid text-on-solid" : done ? "border-line bg-subtle text-fg" : "border-line text-muted",
              )}
            >
              {done ? <Check size={14} strokeWidth={2.5} /> : n}
            </span>
            <span className={cn("min-w-0 truncate text-sm", current ? "font-medium text-fg" : "text-muted max-sm:sr-only")}>
              <span className="sr-only">{tn("stepOf", { n, of: 3 })}: </span>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );

  /* ── Step 1 ─────────────────────────────────────────────────────────── */
  const quickChips: { key: QuickFilter; label: string }[] = [
    { key: "d30", label: tn("quick.d30") },
    { key: "d90", label: tn("quick.d90") },
    { key: "u500", label: tn("quick.u500", { amount: formatMoney(50000) }) },
    { key: "o5000", label: tn("quick.o5000", { amount: formatMoney(500000) }) },
  ];

  const stepOne = (
    <div className="flex flex-col">
      <div className="flex flex-col gap-comfortable px-card py-comfortable">
        <h3 ref={heading} tabIndex={-1} className="text-md font-semibold text-fg outline-none">
          {tn("one.title")}
        </h3>
        <p className="text-sm text-muted">{tn("one.lead")}</p>
        {balances.length > 0 && (
          <>
            <div className="flex flex-col gap-tight sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search size={16} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute left-comfortable top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tn("one.search")}
                  aria-label={tn("one.search")}
                  className="h-11 w-full rounded-control border border-line bg-card pl-10 pr-comfortable text-base text-fg placeholder:text-muted focus:border-ember"
                />
              </div>
              <Select
                value={sort}
                onChange={(v) => setSort(v as Sort)}
                aria-label={tn("one.sort")}
                options={[
                  { value: "oldest", label: tn("one.sortOldest") },
                  { value: "largest", label: tn("one.sortLargest") },
                ]}
              />
            </div>
            <div className="flex flex-wrap gap-tight" role="group" aria-label={tn("one.quickLabel")}>
              {quickChips.map((c) => (
                <Chip key={c.key} selected={quick.includes(c.key)} onClick={() => toggleQuick(c.key)}>
                  {c.label}
                </Chip>
              ))}
            </div>
          </>
        )}
      </div>

      {balances.length === 0 ? (
        <div className="px-card py-hero text-center">
          <p className="text-md font-medium text-fg">{tn("one.emptyTitle")}</p>
          <p className="mt-inline text-base text-muted">{tn("one.emptyBody")}</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="px-card py-hero text-center">
          <p className="text-md font-medium text-fg">{tn("one.noMatchTitle")}</p>
          <Button
            variant="secondary"
            className="mt-comfortable"
            onClick={() => {
              setSearch("");
              setQuick([]);
            }}
          >
            {t("reset")}
          </Button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-tight border-y border-hairline bg-subtle px-card">
            <Checkbox
              checked={allOn}
              indeterminate={!allOn && someOn}
              onCheckedChange={toggleAll}
              disabled={selectable.length === 0}
              label={tn("one.selectAll", { count: selectable.length })}
            />
          </div>
          <ul>
            {visible.map((b) => {
              const on = selected.includes(b.orderId);
              return (
                <li key={b.orderId} className="border-b border-hairline last:border-b-0">
                  <div className={cn("flex items-start gap-tight px-card", on && "bg-ember-wash")}>
                    <Checkbox
                      checked={on}
                      disabled={!!b.pending}
                      onCheckedChange={() => toggle(b.orderId)}
                      aria-label={tn("one.pick", { reference: b.reference })}
                    />
                    <div className="min-w-0 flex-1 py-2.5">
                      <div className="flex items-baseline justify-between gap-tight">
                        <span className="min-w-0 flex-1 truncate text-base font-medium text-fg">{b.customerName || t("walkIn")}</span>
                        <span className="shrink-0 whitespace-nowrap text-base font-semibold tabular-nums text-fg">{formatMoney(b.owed)}</span>
                      </div>
                      <div className="flex items-baseline justify-between gap-tight">
                        <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted">{b.reference}</span>
                        <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted">{tn("one.paidOf", { paid: formatMoney(b.paid), total: formatMoney(b.total) })}</span>
                      </div>
                      <p className="truncate text-sm text-muted">
                        {[b.productName, formatDay(b.visitAt.slice(0, 10)), age(b)].filter(Boolean).join(" · ")}
                      </p>
                      {b.pending && (
                        <p className="mt-inline text-sm text-fg-secondary">
                          {tn("one.pending")}{" "}
                          <button
                            type="button"
                            onClick={() => b.pending && onOpenRequest(b.pending.id)}
                            className="inline-flex min-h-11 items-center font-medium text-brand-foreground underline underline-offset-4 hover:no-underline md:min-h-0"
                          >
                            {tn("one.openRequest")}
                          </button>
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );

  /* ── Step 2 ─────────────────────────────────────────────────────────── */
  const CAT_HELP: Record<WriteOffCategory, string> = {
    uncollectible: tn("catHelp.uncollectible"),
    customer_dispute: tn("catHelp.customer_dispute"),
    business_decision: tn("catHelp.business_decision"),
    administrative: tn("catHelp.administrative"),
  };

  const stepTwo = (
    <div className="flex flex-col gap-section px-card py-section">
      <div>
        <h3 ref={heading} tabIndex={-1} className="text-md font-semibold text-fg outline-none">
          {tn("two.title")}
        </h3>
        <p className="mt-inline text-sm text-muted">{tn("two.lead")}</p>
      </div>

      <section aria-label={tn("two.amountTitle")} className="flex flex-col gap-comfortable">
        <h4 className="text-sm font-medium text-muted">{tn("two.amountTitle")}</h4>
        {single ? (
          <>
            <div className="rounded-card border border-line bg-subtle px-comfortable py-tight">
              <p className="truncate text-base font-medium text-fg">{single.customerName || t("walkIn")}</p>
              <p className="truncate font-mono text-xs text-muted">{single.reference}</p>
            </div>
            <SegmentedControl
              aria-label={tn("two.amountTitle")}
              value={howMuch}
              onChange={(v) => {
                setHowMuch(v as "all" | "part");
                setErrors((e) => ({ ...e, amount: undefined }));
                if (v === "part" && !partText) setPartText(takaText(single.owed));
              }}
              options={[
                { value: "all", label: tn("two.everything", { amount: formatMoney(single.owed) }) },
                { value: "part", label: tn("two.part") },
              ]}
            />
            {howMuch === "part" && (
              <>
                <AmountField
                  id="wo-new-amount"
                  label={tw("approve.amountLabel")}
                  help={tw("approve.amountHelp", { max: formatMoney(single.owed) })}
                  error={errors.amount}
                  value={partText}
                  onChange={(v) => {
                    setPartText(v);
                    setErrors((e) => ({ ...e, amount: undefined }));
                  }}
                />
                {Number.isFinite(partMinor) && partMinor > 0 && partMinor <= single.owed && (
                  <p className="text-sm text-fg-secondary" aria-live="polite">
                    {partMinor === single.owed ? tw("consequence.none") : tn("two.stillOwed", { amount: formatMoney(single.owed - partMinor) })}
                  </p>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <p className="text-sm text-fg-secondary">{tn("two.fullOnly")}</p>
            <ul className="max-h-48 overflow-y-auto rounded-card border border-line">
              {picked.map((b) => (
                <li key={b.orderId} className="flex items-baseline justify-between gap-tight border-b border-hairline px-comfortable py-tight last:border-b-0">
                  <span className="min-w-0 flex-1 truncate text-sm text-fg">
                    {b.customerName || t("walkIn")} <span className="font-mono text-xs text-muted">{b.reference}</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium tabular-nums text-fg">{formatMoney(b.owed)}</span>
                </li>
              ))}
            </ul>
            <p className="flex items-baseline justify-between text-base font-semibold text-fg">
              <span>{tn("two.total", { count: picked.length })}</span>
              <span className="tabular-nums">{formatMoney(total)}</span>
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="wo-new-cat-h" className="flex flex-col gap-comfortable">
        <h4 id="wo-new-cat-h" className="text-sm font-medium text-muted">{tn("two.whyTitle")}</h4>
        <div id="wo-new-categories" tabIndex={-1} role="group" aria-labelledby="wo-new-cat-h" aria-describedby={errors.category ? "wo-new-cat-err" : undefined} className="grid grid-cols-1 gap-tight outline-none sm:grid-cols-2">
          {WRITE_OFF_CATEGORIES.map((c) => (
            <ChoiceCard
              key={c}
              selected={category === c}
              onClick={() => {
                setCategory(c);
                setErrors((e) => ({ ...e, category: undefined }));
              }}
              className="min-h-20 p-comfortable pr-9"
            >
              <span className="block text-base font-medium text-fg">{tw(`categories.${c}`)}</span>
              <span className="mt-inline block text-sm text-muted">{CAT_HELP[c]}</span>
            </ChoiceCard>
          ))}
        </div>
        {errors.category && (
          <p id="wo-new-cat-err" role="alert" className="text-sm text-danger">
            {errors.category}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-tight">
        <FormField
          id="wo-new-note"
          variant="textarea"
          label={tn("two.noteLabel")}
          placeholder={tn("two.notePlaceholder")}
          rows={3}
          value={note}
          error={errors.note}
          onChange={(e) => {
            setNote(e.target.value.slice(0, NOTE_MAX));
            setErrors((x) => ({ ...x, note: undefined }));
          }}
        />
        <p className="text-right text-xs tabular-nums text-muted" aria-live="polite">
          {tn("two.noteCount", { n: note.length, max: NOTE_MAX })}
        </p>
      </section>

      <Notice tone={mode === "off" ? "danger" : "info"} size="sm">
        <span className="block font-medium">{tn("two.doingIt", { name: who })}</span>
        <span className="block">{limitLine}</span>
        {mode === "direct" && limit != null && picked.some(needsSecond) && (
          <span className="mt-inline block">{tn("two.someNeedSecond", { count: picked.filter(needsSecond).length })}</span>
        )}
      </Notice>
    </div>
  );

  /* ── Step 3 ─────────────────────────────────────────────────────────── */
  const stepThree = (
    <div className="flex flex-col gap-section px-card py-section">
      <div>
        <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold text-fg outline-none">
          {tn("three.title", { amount: formatMoney(total), count: picked.length, category: categoryLabel })}
        </h3>
        <p className="mt-inline break-words text-sm text-fg-secondary">“{note.trim()}”</p>
      </div>
      <ul className="rounded-card border border-line">
        {picked.map((b) => {
          const later = needsSecond(b);
          return (
            <li key={b.orderId} className="flex items-start justify-between gap-tight border-b border-hairline px-comfortable py-tight last:border-b-0">
              <div className="min-w-0 flex-1">
                <p className="truncate text-base text-fg">{b.customerName || t("walkIn")}</p>
                <p className="truncate font-mono text-xs text-muted">{b.reference}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-inline">
                <span className="whitespace-nowrap text-base font-medium tabular-nums text-fg">{formatMoney(amountOf(b))}</span>
                <StatusPill tone={later ? "warning" : "success"}>{later ? tn("three.later") : tn("three.now")}</StatusPill>
              </div>
            </li>
          );
        })}
      </ul>
      {laterTotal > 0 && <Notice tone="warning" size="sm">{tn("three.laterNote", { amount: formatMoney(laterTotal) })}</Notice>}
      <Notice tone="info" size="sm">{tn("three.whatItDoes")}</Notice>
    </div>
  );

  /* ── Result ─────────────────────────────────────────────────────────── */
  const stepFour = result && (
    <div className="flex flex-col gap-section px-card py-section">
      <div className="flex items-start gap-comfortable">
        {result.refused.length === picked.length ? (
          <TriangleAlert size={24} strokeWidth={1.5} aria-hidden className="mt-inline shrink-0 text-warning" />
        ) : (
          <CircleCheck size={24} strokeWidth={1.5} aria-hidden className="mt-inline shrink-0 text-success" />
        )}
        <div>
          <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold text-fg outline-none">
            {tn("result.title")}
          </h3>
          <ul className="mt-tight flex flex-col gap-inline text-base text-fg" aria-live="polite">
            <li>{tn("result.written", { count: result.written.length })}</li>
            <li>{tn("result.sent", { count: result.sentForApproval.length })}</li>
            <li>{tn("result.refused", { count: result.refused.length })}</li>
          </ul>
        </div>
      </div>
      {result.written.length > 0 && <p className="text-sm text-muted">{tn("result.writtenNote", { amount: formatMoney(result.written.reduce((s, r) => s + (r.approvedAmount ?? r.amount), 0)) })}</p>}
      {result.sentForApproval.length > 0 && <Notice tone="info" size="sm">{tn("result.sentNote")}</Notice>}
      {result.refused.length > 0 && (
        <section aria-label={tn("result.refusedTitle")} className="flex flex-col gap-tight">
          <h4 className="text-sm font-medium text-muted">{tn("result.refusedTitle")}</h4>
          <ul className="rounded-card border border-danger-line bg-danger-wash">
            {result.refused.map((r) => (
              <li key={r.orderId} className="border-b border-danger-line px-comfortable py-tight last:border-b-0">
                <p className="font-mono text-xs text-muted">{r.reference}</p>
                <p className="text-sm text-fg">{r.message}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  /* ── Footer ─────────────────────────────────────────────────────────── */
  const footer =
    step === 1 ? (
      <div className="flex w-full items-center gap-tight">
        <p className="min-w-0 flex-1 text-sm tabular-nums text-fg-secondary" aria-live="polite">
          {picked.length === 0 ? tn("one.nothingPicked") : tn("one.picked", { sales: sales(picked.length), amount: formatMoney(total) })}
        </p>
        <Button disabled={picked.length === 0 || mode === "off"} onClick={() => setStep(2)}>
          {tn("next")}
        </Button>
      </div>
    ) : step === 2 ? (
      <div className="flex w-full items-center justify-between gap-tight">
        <Button variant="secondary" onClick={() => setStep(1)}>
          {tn("back")}
        </Button>
        <Button disabled={mode === "off"} onClick={goReview}>
          {tn("review")}
        </Button>
      </div>
    ) : step === 3 ? (
      <div className="flex w-full flex-col-reverse gap-tight sm:flex-row sm:items-center sm:justify-between">
        <Button variant="secondary" onClick={() => setStep(2)} disabled={busy}>
          {tn("back")}
        </Button>
        <Button onClick={() => void submit()} loading={busy} className="max-sm:w-full">
          {submitLabel}
        </Button>
      </div>
    ) : (
      <div className="flex w-full flex-col-reverse gap-tight sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onClose}>
          {tn("done")}
        </Button>
        <Button
          onClick={() => {
            onViewWrittenOff();
            onClose();
          }}
        >
          {tn("viewWrittenOff")}
        </Button>
      </div>
    );

  return (
    <Sheet
      open
      onClose={onClose}
      title={tn("title")}
      closeLabel={t("close")}
      side
      footer={footer}
      className="max-md:h-[calc(100dvh-0.5rem)] max-md:max-h-none! md:w-[45rem]!"
    >
      {indicator}
      {step === 1 && stepOne}
      {step === 2 && stepTwo}
      {step === 3 && stepThree}
      {step === 4 && stepFour}
    </Sheet>
  );
}
