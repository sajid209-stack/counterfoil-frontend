"use client";

import { DEMO_STAFF_ID } from "@/lib/session";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useActiveCounterNow } from "@/lib/activeCounter";
import { useApiQuery } from "@/lib/useApi";
import {
  addOrderPayment,
  admitTicket,
  recordScan,
  recordScanActivity,
  recordActivity,
  canTakeNonCash,
  getOperator,
  listTickets,
  peekOrders,
  redeemTicket,
  spendIncluded,
  ticketUses,
  type IncludedKey,
  tillMethods,
  type PaymentMethod,
} from "@/lib/api";
import { formatClockOf, formatDateTime, formatDay, formatMoney } from "@/lib/format";
import { resolveScan, type RefuseReason, type ScanOutcome } from "../_lib/outcome";
import type { ScanRefusal } from "@/lib/api";

/** The gate reason keys, as the record typed kinds. A refusal that carries no
 *  ticket ("notFound") is not written down: there is no entitlement to file it
 *  under. */
const REFUSAL: Record<RefuseReason, ScanRefusal | undefined> = {
  notFound: undefined,
  alreadyRedeemed: "already_redeemed",
  voidRefunded: "void",
  replaced: "replaced",
  terminated: "terminated",
};
import { CameraView } from "./CameraScanner";
import { Verdict } from "./Verdict";
import { GoCard, TileGrid, TileLabel } from "../../_components/Tiles";
import { GoPage, GoPageHeader } from "../../_components/GoPage";

/* A hardware scanner is a keyboard: it types the code fast and presses Enter.
   Everything at a gate follows from that — the field is focused on arrival and
   refocused after every verdict, and a window-level listener catches a burst
   that arrives while focus is somewhere else, which is the one failure mode
   every keyboard-wedge guide warns about. */
const BURST_GAP_MS = 120;
const BURST_MIN = 6;

interface LogEntry {
  id: number;
  code: string;
  title: string;
  verdict: ScanOutcome["verdict"];
  at: Date;
}

export interface ScanReport {
  outcome: ScanOutcome;
  /** The order the scanned ticket belongs to, where it resolved to one. */
  orderId?: string;
}

/**
 * The scanning logic and its screens. `page` is the phone and tablet-upright
 * screen (unchanged); `compact` is the desktop side panel beside the check-in
 * list, which reports each real scan so the list can find the guest.
 */
export function ScanPanel({
  variant = "page",
  embedded = false,
  onScan,
  summary,
}: {
  variant?: "page" | "compact";
  /** The phone's Check in screen draws the page title and the frame itself. */
  embedded?: boolean;
  onScan?: (r: ScanReport) => void;
  summary?: React.ReactNode;
}) {
  const t = useTranslations("scan");
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);
  const [logId, setLogId] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);
  /* A counter, not state: the id is needed BEFORE the render that uses it,
     and minting it inside a state updater got the entry written twice, since
     React invokes an updater more than once on purpose. */
  const seq = useRef(0);
  /* Where the gate is, for the activity log. */
  const gateCounter = useActiveCounterNow().id;
  const [busy, setBusy] = useState(false);
  const [admitted, setAdmitted] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("cash");
  /* A screen button SHOWS a screen; it does not put a guest through a gate.
     Without this the first press admitted a real ticket and every press after
     it got "already redeemed" — the one screen the button exists to show was
     the one screen it could not show twice. A preview writes nothing, so it
     is repeatable for ever, and it stays up until it is dismissed because it
     is there to be looked at. */
  const [preview, setPreview] = useState(false);

  const opQ = useApiQuery(() => getOperator(), []);
  const ticketsQ = useApiQuery(() => listTickets({ pageSize: 2000 }), []);
  const currency = opQ.data?.currency ?? "BDT";
  const methods = useMemo(() => tillMethods(canTakeNonCash()), []);

  const orderOf = useCallback(
    (ticketId?: string, fallback?: string) => fallback ?? (ticketId ? ticketsQ.data?.data.find((x) => x.id === ticketId)?.orderId : undefined),
    [ticketsQ.data],
  );

  const submit = useCallback(
    async (raw: string, opts?: { preview?: boolean }) => {
      const value = raw.trim();
      if (!value || busy) return;
      const showOnly = !!opts?.preview;
      setBusy(true);
      const result = await resolveScan(value);
      /* Redeemed only once the gate has decided to admit, and only for a
         ticket that admits one — a group is spent person by person on the
         verdict itself. */
      if (!showOnly && result.verdict === "admit" && result.ticketId) await redeemTicket(result.ticketId);
      /* And write it down, refusals included. A tally says how many were turned
         away; the log says which ticket, on which code, and why, which is what
         answers a guest at the counter insisting they have not been in. It is
         filed against the ticket the CODE resolved to, so a replaced code shows
         up under the entitlement it belongs to rather than nowhere. */
      const refusal = result.reason ? REFUSAL[result.reason] : undefined;
      if (!showOnly && result.ticketId && (result.verdict !== "refuse" || refusal)) {
        const filed = await recordScan({
          ticketId: result.ticketId,
          credentialId: result.credentialId,
          outcome: result.verdict === "refuse" ? "refused" : "admitted",
          ...(refusal ? { refusal } : {}),
          ...(result.verdict === "admit" ? { admitted: 1 } : {}),
        });
        if (filed.ok) recordScanActivity(filed.data, { counterId: gateCounter });
      }
      /* A code that is no ticket at all has nothing to file a scan against, but
         the log still wants to know someone tried it. */
      if (!showOnly && result.verdict === "refuse" && !result.ticketId) {
        recordActivity({ kind: "ticket.refused", counterId: gateCounter, data: { reason: "unknown", code: result.code } });
      }
      setBusy(false);
      setPreview(showOnly);
      setOutcome(result);
      setAdmitted(result.group?.admitted ?? 0);
      setCode("");
      if (showOnly) return; // a screen someone looked at is not a scan
      const id = (seq.current += 1);
      setLogId(id);
      setLog((prev) => [{ id, code: result.code, title: result.title, verdict: result.verdict, at: new Date() }, ...prev].slice(0, 8));
      onScan?.({ outcome: result, orderId: orderOf(result.ticketId, result.balance?.orderId) });
    },
    [busy, gateCounter, onScan, orderOf],
  );

  const close = useCallback(() => {
    setOutcome(null);
    setPreview(false);
    input.current?.focus();
  }, []);

  /* The safety net: a burst of keystrokes ending in Enter, arriving while the
     field does NOT have focus, is a scanner — a person typing cannot hold a
     120ms cadence for six characters. Keystrokes inside the field are left to
     the field, so nothing is submitted twice. */
  const decisionOpen = outcome?.verdict === "group" || outcome?.verdict === "balance";
  useEffect(() => {
    /* Left armed while a plain verdict is up, so a steward can keep scanning
       without touching the screen — the next scan replaces the last one. A
       verdict that is waiting on a decision does hold the gate. */
    if (decisionOpen) return;
    let buffer = "";
    let last = 0;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const now = Date.now();
      if (now - last > BURST_GAP_MS) buffer = "";
      last = now;
      if (e.key === "Enter") {
        const captured = buffer;
        buffer = "";
        if (captured.length >= BURST_MIN) {
          e.preventDefault();
          void submit(captured);
        }
        return;
      }
      if (e.key.length === 1) buffer += e.key;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [decisionOpen, submit]);

  const settle = async () => {
    if (!outcome?.balance || busy) return;
    if (preview) {
      // Show where the button leads without taking anyone's money.
      setOutcome({ ...outcome, verdict: outcome.group ? "group" : "admit", balance: undefined });
      return;
    }
    setBusy(true);
    const res = await addOrderPayment(outcome.balance.orderId, method, outcome.balance.amount, "Gate", DEMO_STAFF_ID);
    if (!res.ok) {
      setBusy(false);
      return;
    }
    if (!outcome.group) await redeemTicket(outcome.balance.ticketId);
    if (!outcome.group) {
      const filed = await recordScan({ ticketId: outcome.balance.ticketId, credentialId: outcome.credentialId, outcome: "admitted", admitted: 1 });
      if (filed.ok) recordScanActivity(filed.data, { counterId: gateCounter });
    }
    setBusy(false);
    const next: ScanOutcome = { ...outcome, verdict: outcome.group ? "group" : "admit", balance: undefined };
    setOutcome(next);
    setLog((prev) => prev.map((e) => (e.id === logId ? { ...e, verdict: next.verdict } : e)));
    onScan?.({ outcome: next, orderId: outcome.balance.orderId });
  };

  const admit = async (count: number) => {
    if (!outcome?.group || busy) return;
    if (preview) {
      const cap = outcome.group.admits;
      setAdmitted((n) => Math.min(cap, n + count));
      return;
    }
    setBusy(true);
    const res = await admitTicket(outcome.group.ticketId, count);
    setBusy(false);
    if (res.ok) {
      setAdmitted(res.data.admitted ?? 0);
      const filed = await recordScan({ ticketId: outcome.group.ticketId, credentialId: outcome.credentialId, outcome: "admitted", admitted: count });
      if (filed.ok) recordScanActivity(filed.data, { counterId: gateCounter });
      onScan?.({ outcome, orderId: orderOf(outcome.group.ticketId) });
    }
  };

  /* A ticket that carries rides and swims: spend one kind, then show what is left. */
  const spend = async (key: IncludedKey, count: number) => {
    if (!outcome?.uses || !outcome.group || busy) return;
    if (preview) {
      setOutcome({ ...outcome, uses: outcome.uses.map((u) => (u.key === key ? { ...u, left: u.left - count } : u)) });
      return;
    }
    setBusy(true);
    const res = await spendIncluded(outcome.group.ticketId, key, count);
    if (res.ok) {
      setOutcome({ ...outcome, uses: ticketUses(res.data) });
      if (key === "entry") {
        const filed = await recordScan({ ticketId: outcome.group.ticketId, credentialId: outcome.credentialId, outcome: "admitted", admitted: count });
        if (filed.ok) recordScanActivity(filed.data, { counterId: gateCounter });
      }
      onScan?.({ outcome, orderId: orderOf(outcome.group.ticketId) });
    }
    setBusy(false);
  };

  const tally = useMemo(() => {
    const out = { admit: 0, refuse: 0, balance: 0 };
    for (const e of log) {
      if (e.verdict === "refuse") out.refuse += 1;
      else if (e.verdict === "balance") out.balance += 1;
      else out.admit += 1;
    }
    return out;
  }, [log]);

  /* One button per screen the gate can show, each wired to a real ticket that
     produces it. Codes are read from the seed rather than listed: what this
     replaces was the first four tickets in the file, three of which happened
     to be void or already used, so the demo's own examples mostly refused. */
  const screens = useMemo(() => {
    const tickets = ticketsQ.data?.data ?? [];
    const orders = peekOrders();
    const due = (orderId: string) => {
      const o = orders.find((x) => x.id === orderId);
      return o ? Math.max(0, o.total - o.payments.reduce((s, p) => s + p.amount, 0)) : 0;
    };
    const valid = tickets.find((x) => x.status === "issued" && due(x.orderId) === 0 && (x.admits ?? 1) === 1);
    const used = tickets.find((x) => x.status === "redeemed");
    const owing = tickets.find((x) => x.status === "issued" && due(x.orderId) > 0);
    return [
      valid && { key: "admit", label: t("screenAdmit"), code: valid.code, Icon: Check, tone: "bg-inverse text-inverse-fg" },
      used && { key: "refuse", label: t("screenRefused"), code: used.code, Icon: X, tone: "bg-danger-solid text-on-solid" },
      owing && { key: "owing", label: t("screenOwing"), code: owing.code, Icon: Wallet, tone: "bg-warning-wash text-fg" },
    ].filter(Boolean) as { key: string; label: string; code: string; Icon: typeof Check; tone: string }[];
  }, [ticketsQ.data, t]);

  const verdictLabels = outcome && {
    admit: t("admit"),
    admitCount: (count: number) => t("admitCount", { count }),
    doNotAdmit: t("doNotAdmit"),
    balanceDue: t("balanceDue"),
    reason: outcome.reason ? t(outcome.reason) : outcome.title,
    advice: outcome.reason ? t(`advice_${outcome.reason}`) : "",
    note: outcome.note ?? "",
    usedAt: outcome.usedAt ? t("usedAt", { when: formatDateTime(outcome.usedAt) }) : undefined,
    dated: outcome.dated ? t("datedFor", { date: formatDay(outcome.dated) }) : undefined,
    code: outcome.code,
    dismiss: outcome.verdict === "group" || outcome.verdict === "balance" ? t("scanNext") : t("readyNext"),
    plusOne: t("plusOne"),
    plusOneLabel: t("plusOneLabel"),
    admitAll: (count: number) => t("admitAll", { count }),
    everyoneIn: t("everyoneIn"),
    groupSummary: outcome.group ? t("groupSummary", { reason: outcome.title, size: outcome.group.admits, admitted }) : "",
    takeAndAdmit: outcome.balance ? t("takeAndAdmit", { amount: formatMoney(outcome.balance.amount, currency) }) : "",
    amount: outcome.balance ? formatMoney(outcome.balance.amount, currency) : "",
    paidOf: outcome.balance
      ? t("paidOf", { paid: formatMoney(outcome.balance.paid, currency), total: formatMoney(outcome.balance.total, currency) })
      : undefined,
    methodLabel: (m: PaymentMethod) => t(`method_${m}`),
    previewNote: t("previewNote"),
    useLabel: (key: IncludedKey) => t(`use_${key}`),
    useLeft: (left: number, count: number) => t("useLeft", { left, count }),
    useOne: t("useOne"),
    useAll: (count: number) => t("useAll", { count }),
    useDone: t("useDone"),
    allUsed: t("allUsed"),
  };

  const camLabels = {
    viewfinder: t("viewfinder"),
    aim: t("aimInstruction"),
    idle: t("idleInstruction"),
    start: t("startCamera"),
    stop: t("stopCamera"),
    starting: t("startingCamera"),
    none: t("noCameraHere"),
    torch: t("cameraTorch"),
    switchCamera: t("switchCamera"),
    denied: t("cameraDenied"),
    deniedHint: t("cameraDeniedHint"),
    retry: t("cameraRetry"),
  };
  /* The desktop side panel: camera, the code field, the last verdict, then
     whatever the screen wants under it (today's counts). One card; sizes per
     docs/pos-desktop.md section 8 (40px field, 36px chips, 14px labels). */
  if (variant === "compact") {
    return (
      <div data-scan-panel className="card-surface flex min-w-0 flex-col gap-comfortable p-card">
        <div className="flex items-center justify-between gap-tight">
          <h2 className="min-w-0 truncate text-md font-semibold">{t("title")}</h2>
          <p className="flex shrink-0 items-center gap-tight">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", busy ? "bg-muted" : "bg-ember-solid")} />
            <span className="text-sm text-muted">{busy ? t("checking") : t("armed")}</span>
          </p>
        </div>

        <CameraView compact onCode={(value) => void submit(value)} labels={camLabels} />

        <div className="flex flex-col gap-tight">
          <label htmlFor="scan-code" className="text-base font-medium">{t("codeFieldLabel")}</label>
          <div className="flex gap-tight">
            <span data-focus-host className="block min-w-0 flex-1">
              <input
                id="scan-code"
                ref={input}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void submit(code);
                }}
                placeholder={t("codePlaceholder")}
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                className="h-10 w-full min-w-0 rounded-control bg-subtle px-comfortable font-mono text-base tracking-wide transition-colors duration-quick focus:ring-2 focus:ring-ember"
              />
            </span>
            <Button variant="primary" className="h-10 shrink-0 text-base font-medium" disabled={!code.trim() || busy} onClick={() => void submit(code)}>
              {t("check")}
            </Button>
          </div>
          <p className="text-sm text-muted">{t("fieldHint")}</p>
        </div>

        {outcome && verdictLabels && (
          <Verdict
            compact
            outcome={outcome}
            preview={preview}
            labels={verdictLabels}
            admitted={admitted}
            busy={busy}
            methods={methods}
            method={method}
            onMethod={setMethod}
            onAdmit={admit}
            onSpend={spend}
            onSettle={settle}
            onClose={close}
          />
        )}

        {summary}

        {log.length > 0 && (
          <section className="flex flex-col gap-inline">
            <p className="text-base font-semibold">{t("recentTitle")}</p>
            <ul className="flex flex-col">
              {log.slice(0, 3).map((e) => (
                <li key={e.id} className="flex h-9 items-center gap-tight border-t border-line first:border-t-0">
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full",
                      e.verdict === "refuse" ? "bg-danger-solid text-on-solid" : e.verdict === "balance" ? "bg-warning-wash text-fg" : "bg-inverse text-inverse-fg",
                    )}
                  >
                    {e.verdict === "refuse" ? <X size={12} strokeWidth={3} /> : e.verdict === "balance" ? <Wallet size={12} strokeWidth={2} /> : <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm">
                    <span className="font-mono font-semibold">{e.code}</span>
                    <span className="text-muted"> · {e.title || t(`tally_${e.verdict === "refuse" ? "refuse" : e.verdict === "balance" ? "balance" : "admit"}`)}</span>
                  </span>
                  <span className="shrink-0 text-sm text-muted">{formatClockOf(e.at)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {screens.length > 0 && (
          <section className="flex flex-col gap-inline">
            <p className="text-base font-semibold">{t("screensTitle")}</p>
            <div className="flex flex-wrap gap-tight">
              {screens.map((sc) => (
                <button
                  key={sc.key}
                  type="button"
                  onClick={() => void submit(sc.code, { preview: true })}
                  className="flex h-9 items-center gap-tight rounded-control bg-card pl-inline pr-comfortable text-base font-medium ring-1 ring-inset ring-line hover:bg-nav-hover"
                >
                  <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", sc.tone)}>
                    <sc.Icon size={12} strokeWidth={2.5} />
                  </span>
                  {sc.label}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }


  const frame = (children: React.ReactNode) =>
    embedded ? (
      <div className="flex w-full min-w-0 flex-col pb-28 lg:pb-section">{children}</div>
    ) : (
      <GoPage width="wide">
        <main className="mx-auto flex w-full max-w-248 flex-col pt-tight pb-28 lg:pb-section rail:max-w-none rail:py-0 rail:pb-0">{children}</main>
      </GoPage>
    );

  return frame(
    <>
      {/* Phone and tablet-upright: as before. From the desktop up both columns
          step aside (display: contents) so every card is a cell of one grid:
          the camera on the left, tall, and on the right the field, what this
          device has done, and the example screens under the log. */}
      <div className="flex w-full flex-col gap-comfortable lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start rail:grid-cols-12 rail:gap-section">
        <div className="flex min-w-0 flex-col gap-comfortable rail:contents">
          {!embedded && (
            <GoPageHeader
              title={t("title")}
              subtitle={t("subtitle")}
              className="mb-0! rail:col-span-12 rail:col-start-1 rail:row-start-1 rail:mb-inline!"
            />
          )}

          {/* The camera view is always here, so the scanning area never moves. */}
          <div className="min-w-0 rail:col-span-7 rail:col-start-1 rail:row-span-4 rail:row-start-2">
            <CameraView onCode={(value) => void submit(value)} labels={camLabels} />
          </div>

          {/* The field a hardware scanner types into: always armed. */}
          <section className="flex flex-col gap-comfortable p-card card-surface rail:col-span-5 rail:col-start-8">
            <p className="flex items-center gap-tight">
              <span aria-hidden className={cn("h-2 w-2 shrink-0 rounded-full", busy ? "bg-muted" : "bg-ember-solid")} />
              <span className="text-sm font-medium text-muted">{busy ? t("checking") : t("armed")}</span>
            </p>
            <label htmlFor="scan-code" className="text-md font-semibold">{t("codeFieldLabel")}</label>
            <div className="flex gap-tight">
              <span data-focus-host className="block min-w-0 flex-1">
                <input
                  id="scan-code"
                  ref={input}
                  autoFocus
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void submit(code);
                  }}
                  placeholder={t("codePlaceholder")}
                  inputMode="text"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-14 w-full min-w-0 rounded-inner bg-subtle px-section font-mono text-lg tracking-wide transition-colors duration-quick focus:ring-2 focus:ring-ember"
                />
              </span>
              <Button size="lg" variant="primary" className="h-14 shrink-0 text-md font-semibold" disabled={!code.trim() || busy} onClick={() => void submit(code)}>
                {t("check")}
              </Button>
            </div>
            <p className="text-sm text-muted">{t("fieldHint")}</p>
          </section>
        </div>

        {/* What this device has done since the screen was opened, then the
            example screens. */}
        <aside className="flex flex-col gap-comfortable rail:contents">
          <GoCard title={t("sessionTitle")} className="rail:col-span-5 rail:col-start-8">
            {log.length > 0 && (
              <TileGrid cols={3} className="text-center rail:gap-0">
                {(
                  [
                    ["admit", tally.admit, Check],
                    ["refuse", tally.refuse, X],
                    ["balance", tally.balance, Wallet],
                  ] as const
                ).map(([key, value, Icon]) => (
                  <div key={key} className="flex flex-col items-center gap-inline rounded-inner bg-subtle py-comfortable rail:rounded-none rail:border-l rail:border-line rail:bg-transparent rail:first:border-l-0">
                    <Icon size={16} strokeWidth={1.5} aria-hidden className="text-muted" />
                    <span className="text-xl font-semibold tabular-nums">{value}</span>
                    <span className="text-sm text-muted">{t(`tally_${key}`)}</span>
                  </div>
                ))}
              </TileGrid>
            )}
            {log.length === 0 && <p className="text-sm text-muted">{t("noScansYet")}</p>}
          </GoCard>

          {log.length > 0 && (
            <section className="flex flex-col gap-tight rail:col-span-5 rail:col-start-8">
              <TileLabel className="px-inline">{t("recentTitle")}</TileLabel>
              <ul className="flex flex-col gap-tight rail:rounded-card rail:bg-card rail:shadow-card rail:gap-0 rail:overflow-hidden">
                {log.map((e) => (
                  <li key={e.id} className="card-surface flex items-center gap-comfortable p-comfortable rail:rounded-none rail:border-t rail:border-line rail:bg-transparent rail:px-card rail:shadow-none rail:first:border-t-0">
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full",
                        e.verdict === "refuse" ? "bg-danger-solid text-on-solid" : e.verdict === "balance" ? "bg-warning-wash text-fg" : "bg-inverse text-inverse-fg",
                      )}
                    >
                      {e.verdict === "refuse" ? <X size={16} strokeWidth={3} /> : e.verdict === "balance" ? <Wallet size={16} strokeWidth={2} /> : <Check size={16} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm font-semibold">{e.code}</span>
                      <span className="block truncate text-sm text-muted">{e.title || t(`tally_${e.verdict === "refuse" ? "refuse" : e.verdict === "balance" ? "balance" : "admit"}`)}</span>
                    </span>
                    <span className="shrink-0 text-sm text-muted">{formatClockOf(e.at)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {screens.length > 0 && (
            <section className="flex flex-col gap-tight rail:col-span-5 rail:col-start-8">
              <TileLabel className="px-inline">{t("screensTitle")}</TileLabel>
              {/* Each button wears the treatment of the screen it opens, so the
                  row doubles as the key to the three. */}
              <div className="flex flex-wrap gap-tight">
                {screens.map((sc) => (
                  <button
                    key={sc.key}
                    type="button"
                    onClick={() => void submit(sc.code, { preview: true })}
                    className="flex min-h-12 items-center gap-tight rounded-full bg-card py-inline pl-inline pr-comfortable shadow-card text-base font-medium active:bg-muted-wash"
                  >
                    <span aria-hidden className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", sc.tone)}>
                      <sc.Icon size={16} strokeWidth={2.5} />
                    </span>
                    {sc.label}
                  </button>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {outcome && verdictLabels && (
        <Verdict
          outcome={outcome}
          preview={preview}
          labels={verdictLabels}
          admitted={admitted}
          busy={busy}
          methods={methods}
          method={method}
          onMethod={setMethod}
          onAdmit={admit}
            onSpend={spend}
          onSettle={settle}
          onClose={close}
        />
      )}
    </>,
  );
}
