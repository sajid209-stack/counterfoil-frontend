"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button, DataTable, EmptyState, FilterSearch, PageShell, Pagination, SegmentedControl, Select, StatStrip, type Column } from "@/components/ui";
import { PageToolbar } from "@/components/ui/PageShell";
import { ORDERS, ORDER_STATUS, RAILS_NOW, VENUES, collectedOn, commissionOn, type OrderStatus, type RailsOrder } from "../_lib/data";
import { minutes, money, when } from "../_lib/format";
import { OrderSheet, OrderStatusPill, slotText, venueName } from "../_parts/OrderSheet";

const PAGE_SIZE = 20;
const DAY_MS = 86_400_000;
const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "21", label: "Last 21 days" },
  { value: "all", label: "All" },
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
    { key: "number", header: "Order", mono: true, render: (o) => <span className="whitespace-nowrap">{o.number}</span> },
    { key: "placed", header: "Placed", render: (o) => <span className="whitespace-nowrap">{when(o.placedAt)}</span> },
    { key: "venue", header: "Venue", render: (o) => <span className="min-w-32">{venueName(o.venueId)}</span> },
    {
      key: "slot",
      header: "Slot",
      render: (o) => (
        <div className="flex flex-col">
          <span className="whitespace-nowrap">{slotText(o)}</span>
          <span className="text-sm text-muted">{minutes(o.slot.durationMinutes)}</span>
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
    { key: "status", header: "Status", render: (o) => <span className="inline-flex whitespace-nowrap"><OrderStatusPill status={o.status} /></span> },
    { key: "total", header: "Total", align: "right", render: (o) => money(o.total) },
    {
      key: "paid",
      header: "Paid",
      align: "right",
      /* A refunded order's money went back to the buyer: strike it so the column never reads as money held. */
      render: (o) =>
        o.status === "refunded" && o.paid ? (
          <span className="text-muted line-through" aria-label={`${money(o.paid)}, refunded`}>{money(o.paid)}</span>
        ) : o.paid ? (
          money(o.paid)
        ) : (
          <span className="text-muted">–</span>
        ),
    },
    {
      key: "commission",
      header: "Commission",
      align: "right",
      /* No commission is earned on a refunded sale. */
      render: (o) => (o.status === "fulfilled" || o.status === "partially_paid" ? money(o.commission) : <span className="text-muted">–</span>),
    },
  ];


  return (
    <PageShell title="Sales" description="Every order Turfly has placed through Rails, newest first.">
      <div className="flex flex-col gap-major">
        <PageToolbar>
          <div className="flex flex-wrap items-center gap-tight">
            <FilterSearch value={q} onChange={change(setQ)} placeholder="Search order or buyer" aria-label="Search by order number or buyer name" />
            <Select aria-label="Status" value={status} onChange={change(setStatus)} options={STATUS_OPTIONS} size="sm" className="w-full sm:w-48" />
            <Select aria-label="Venue" value={venue} onChange={change(setVenue)} options={VENUE_OPTIONS} size="sm" className="w-full sm:w-52" />
            <SegmentedControl aria-label="Date range" options={RANGES} value={range} onChange={change(setRange)} size="sm" tone="neutral" />
          </div>
        </PageToolbar>

        <StatStrip
          columns={3}
          items={[
            { key: "orders", label: filtered ? "Orders found" : "Orders", value: rows.length.toLocaleString("en-IN"), context: filtered ? `of ${ORDERS.length} in total` : undefined },
            { key: "collected", label: "Collected", value: money(totals.collected), context: "Paid, less refunds" },
            { key: "commission", label: "Commission", value: money(totals.commission), context: "Comes off on your monthly statement" },
          ]}
        />

        <DataTable
          columns={columns}
          rows={pageRows}
          getRowId={(o) => o.id}
          onRowClick={(o) => setOpenId(o.id)}
          renderCard={(o) => (
            <div className="flex flex-col gap-tight">
              <div className="flex items-baseline justify-between gap-section">
                <span className="font-mono text-base font-medium text-fg">{o.number}</span>
                <span className="text-base font-medium text-fg">{money(o.total)}</span>
              </div>
              <p className="text-sm text-muted">{venueName(o.venueId)} · placed {when(o.placedAt)}</p>
              <p className="text-sm text-muted">{slotText(o)} · {minutes(o.slot.durationMinutes)}</p>
              <div className="flex flex-wrap items-center justify-between gap-tight">
                <span className="text-sm text-fg">{o.buyer.name} <span className="text-muted">{o.buyer.phone}</span></span>
                <OrderStatusPill status={o.status} />
              </div>
              {o.paid > 0 &&
                (o.status === "refunded" ? (
                  <p className="text-sm text-muted">{money(o.paid)} refunded to the buyer · no commission</p>
                ) : (
                  <p className="text-sm text-muted">Paid {money(o.paid)} · commission {money(o.commission)}</p>
                ))}
            </div>
          )}
          minWidth="66rem"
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
