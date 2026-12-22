"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button, DataTable, EmptyState, FilterSearch, PageShell, Pagination, SegmentedControl, Select, type Column } from "@/components/ui";
import { ORDERS, ORDER_STATUS, RAILS_NOW, VENUES, collectedOn, commissionOn, type OrderStatus, type RailsOrder } from "../_lib/data";
import { date, minutes, money, when } from "../_lib/format";
import { OrderSheet, OrderStatusPill, slotText, venueName } from "../_parts/OrderSheet";

const PAGE_SIZE = 20;
const DAY_MS = 86_400_000;
const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "21", label: "Last 21 days" },
  { value: "all", label: "All time" },
];
const STATUS_ORDER: OrderStatus[] = ["placing", "awaiting_payment", "partially_paid", "fulfilled", "expired", "failed", "payment_stranded", "refunded"];
const STATUS_OPTIONS = [{ value: "all", label: "All statuses" }, ...STATUS_ORDER.map((s) => ({ value: s, label: ORDER_STATUS[s].label }))];
const VENUE_OPTIONS = [{ value: "all", label: "All venues" }, ...VENUES.map((v) => ({ value: v.id, label: v.name }))];

export default function Page() {
  return (
    <Suspense>
      <Sales />
    </Suspense>
  );
}

function Sales() {
  const params = useSearchParams();
  const initial = params.get("status");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(initial && initial in ORDER_STATUS ? initial : "all");
  const [venue, setVenue] = useState("all");
  const [range, setRange] = useState("all");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const since = range === "all" ? 0 : RAILS_NOW - Number(range) * DAY_MS;
    return ORDERS.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (venue === "all" || o.venueId === venue) &&
        Date.parse(o.placedAt) >= since &&
        (!needle || o.number.toLowerCase().includes(needle) || o.buyer.name.toLowerCase().includes(needle)),
    );
  }, [q, status, venue, range]);

  const totals = useMemo(() => {
    let collected = 0;
    let commission = 0;
    for (const o of rows) {
      const c = collectedOn(o);
      collected += c;
      if (c > 0) commission += commissionOn(c, o.commissionBps);
    }
    return { collected, commission };
  }, [rows]);

  const filtered = q.trim() !== "" || status !== "all" || venue !== "all" || range !== "all";
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const open = ORDERS.find((o) => o.id === openId) ?? null;

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };
  const clear = () => {
    setQ("");
    setStatus("all");
    setVenue("all");
    setRange("all");
    setPage(1);
  };

  const columns: Column<RailsOrder>[] = [
    {
      key: "order",
      header: "Order",
      render: (o) => (
        <div className="flex flex-col">
          <span className="whitespace-nowrap font-medium text-fg">{o.number}</span>
          <span className="whitespace-nowrap text-sm text-muted">{when(o.placedAt)}</span>
        </div>
      ),
    },
    {
      key: "venue",
      header: "Venue",
      render: (o) => (
        <div className="flex flex-col">
          <span className="min-w-32">{venueName(o.venueId)}</span>
          <span className="whitespace-nowrap text-sm text-muted">
            {slotText(o)} · {minutes(o.slot.durationMinutes)}
          </span>
        </div>
      ),
    },
    {
      key: "buyer",
      header: "Buyer",
      render: (o) => (
        <div className="flex flex-col">
          <span className="whitespace-nowrap">{o.buyer.name}</span>
          <span className="whitespace-nowrap text-sm text-muted">{o.buyer.phone}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (o) => (
        <span className="inline-flex whitespace-nowrap">
          <OrderStatusPill status={o.status} />
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      /* A refunded order's money went back to the buyer: the paid amount stays, struck through. */
      render: (o) => (
        <div className="flex flex-col items-end">
          <span className="font-medium text-fg">{money(o.total)}</span>
          {o.status === "refunded" && o.paid ? (
            <span className="text-sm text-muted line-through" aria-label={`${money(o.paid)} paid, refunded`}>
              {money(o.paid)}
            </span>
          ) : o.paid ? (
            <span className="text-sm text-muted">{money(o.paid)} paid</span>
          ) : (
            <span className="text-sm text-muted">Not paid</span>
          )}
        </div>
      ),
    },
    {
      key: "commission",
      header: "Commission",
      align: "right",
      /* No commission is earned on a refunded sale. */
      render: (o) => (o.status === "fulfilled" || o.status === "partially_paid" ? money(o.commission) : <span className="text-muted">No commission</span>),
    },
  ];

  const count = rows.length.toLocaleString("en-IN");

  return (
    <PageShell title="Sales" description="Every order Turfly has placed through Rails, newest first.">
      <div className="flex flex-col gap-section">
        <div className="flex flex-wrap items-center gap-tight">
          <FilterSearch value={q} onChange={change(setQ)} placeholder="Search order or buyer" aria-label="Search by order number or buyer name" />
          <Select aria-label="Status" value={status} onChange={change(setStatus)} options={STATUS_OPTIONS} size="sm" className="w-full sm:w-48" />
          <Select aria-label="Venue" value={venue} onChange={change(setVenue)} options={VENUE_OPTIONS} size="sm" className="w-full sm:w-52" />
          <Select aria-label="Period" value={range} onChange={change(setRange)} options={RANGES} size="sm" className="w-full md:hidden" />
          <div className="hidden md:block">
            <SegmentedControl aria-label="Date range" options={RANGES} value={range} onChange={change(setRange)} size="sm" tone="neutral" />
          </div>
        </div>

        <p className="text-sm text-muted" aria-live="polite">
          {filtered ? `${count} of ${ORDERS.length} orders` : `${count} orders`} · {money(totals.collected)} collected, paid less refunds · {money(totals.commission)} commission, off on your monthly statement
        </p>

        <DataTable
          columns={columns}
          rows={pageRows}
          getRowId={(o) => o.id}
          onRowClick={(o) => setOpenId(o.id)}
          cardVariant="list"
          phoneGroup={(o) => date(o.placedAt)}
          renderCard={(o) => (
            <div className="flex flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-section">
                <span className="text-base font-medium text-fg">{o.number}</span>
                <span className="text-base font-medium text-fg">{money(o.total)}</span>
              </div>
              <div className="flex items-center justify-between gap-section">
                <span className="truncate text-sm text-muted">
                  {venueName(o.venueId)} · {slotText(o)}
                </span>
                <OrderStatusPill status={o.status} />
              </div>
              <p className="truncate text-sm text-muted">
                {o.buyer.name}
                {o.paid > 0 ? (o.status === "refunded" ? ` · ${money(o.paid)} refunded, no commission` : ` · ${money(o.paid)} paid, commission ${money(o.commission)}`) : ""}
              </p>
            </div>
          )}
          minWidth="56rem"
          height="page"
          emptyState={
            <EmptyState
              title="No orders match"
              message="Try a different status, venue or date range, or search for fewer letters."
              action={
                <Button variant="secondary" onClick={clear}>
                  Clear filters
                </Button>
              }
            />
          }
        />

        <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
      </div>
      <OrderSheet order={open} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}
