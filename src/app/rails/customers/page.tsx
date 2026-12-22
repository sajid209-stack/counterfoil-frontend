"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { DataTable, EmptyState, FilterSearch, PageShell, Pagination, Sheet, Button, FactGrid, type Column } from "@/components/ui";
import { PageToolbar } from "@/components/ui/PageShell";
import { ORDERS, buyers, venueById, type Buyer } from "../_lib/data";
import { ago, money, when } from "../_lib/format";
import { OrderSheet, OrderStatusPill } from "../_parts/OrderSheet";

const PAGE_SIZE = 20;
const ALL = buyers();

const venueNames = (b: Buyer) => b.venues.map((id) => venueById(id)?.name ?? "Venue").join(", ");

export default function Page() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [buyerKey, setBuyerKey] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle ? ALL.filter((b) => b.name.toLowerCase().includes(needle) || b.phone.replace(/\s/g, "").includes(needle.replace(/\s/g, ""))) : ALL;
  }, [q]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const buyer = ALL.find((b) => b.key === buyerKey) ?? null;
  const buyerOrders = useMemo(() => (buyer ? ORDERS.filter((o) => o.buyer.name === buyer.key) : []), [buyer]);
  const order = ORDERS.find((o) => o.id === orderId) ?? null;
  /* The buyer stays remembered while one of their orders is open, so Back returns to them. */
  const sheetBuyer = orderId ? null : buyer;

  const columns: Column<Buyer>[] = [
    { key: "name", header: "Name", render: (b) => <span className="font-medium text-fg">{b.name}</span> },
    { key: "phone", header: "Phone", render: (b) => b.phone },
    { key: "orders", header: "Orders", align: "right", render: (b) => b.orders },
    { key: "paid", header: "Paid orders", align: "right", render: (b) => b.paidOrders },
    { key: "spent", header: "Spent", align: "right", render: (b) => money(b.spent) },
    { key: "venues", header: "Venues", render: (b) => <span className="text-muted">{venueNames(b)}</span> },
    { key: "last", header: "Last order", render: (b) => <span className="whitespace-nowrap">{ago(b.lastAt)}</span> },
  ];

  return (
    <PageShell
      title="Customers"
      description="Buyers who booked through Turfly. Turfly keeps their full details; Rails shows a name and a masked phone, and never adds them to a venue’s own customer list."
    >
      <div className="flex flex-col gap-major">
        <PageToolbar>
          <FilterSearch
            value={q}
            onChange={(v) => {
              setQ(v);
              setPage(1);
            }}
            placeholder="Search name or phone"
            aria-label="Search buyers by name or phone"
          />
        </PageToolbar>

        <DataTable
          columns={columns}
          rows={pageRows}
          getRowId={(b) => b.key}
          onRowClick={(b) => setBuyerKey(b.key)}
          renderCard={(b) => (
            <div className="flex flex-col gap-inline">
              <div className="flex items-baseline justify-between gap-section">
                <span className="text-base font-medium text-fg">{b.name}</span>
                <span className="text-base font-medium text-fg">{money(b.spent)}</span>
              </div>
              <p className="text-sm text-muted">{b.phone}</p>
              <p className="text-sm text-muted">{b.orders} {b.orders === 1 ? "order" : "orders"} ({b.paidOrders} paid) · {venueNames(b)} · {ago(b.lastAt)}</p>
            </div>
          )}
          minWidth="56rem"
          height="page"
          emptyState={
            <EmptyState
              title="No buyers match"
              message="Check the spelling, or search for fewer letters."
              action={
                <Button variant="secondary" onClick={() => setQ("")}>
                  Clear search
                </Button>
              }
            />
          }
        />
        <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
      </div>

      <Sheet side open={!!sheetBuyer} onClose={() => setBuyerKey(null)} title={buyer?.name ?? "Buyer"} closeLabel="Close buyer">
        {buyer && (
          <div className="flex flex-col gap-major px-gutter pb-major pt-section">
            <FactGrid
              columns={2}
              tone="primary"
              facts={[
                { key: "phone", label: "Phone", value: buyer.phone },
                { key: "spent", label: "Spent", value: money(buyer.spent) },
                { key: "orders", label: "Orders", value: `${buyer.orders} (${buyer.paidOrders} paid)` },
                { key: "last", label: "Last order", value: ago(buyer.lastAt) },
                { key: "venues", label: "Venues", value: venueNames(buyer), span: "full" },
              ]}
            />
            <p className="text-sm text-muted">Turfly keeps the full record. Venue staff see a name and a masked phone.</p>
            <section className="flex flex-col gap-comfortable">
              <h3 className="text-md font-semibold text-fg">Orders</h3>
              <ul className="flex flex-col">
                {buyerOrders.map((o) => (
                  <li key={o.id} className="border-b border-hairline last:border-0">
                    <button
                      type="button"
                      onClick={() => setOrderId(o.id)}
                      className="flex min-h-14 w-full items-center gap-comfortable py-comfortable text-left hover:bg-subtle"
                    >
                      <span className="flex min-w-0 flex-1 flex-col gap-inline">
                        <span className="font-mono text-base text-fg">{o.number}</span>
                        <span className="truncate text-sm text-muted">
                          {venueById(o.venueId)?.name} · {when(o.placedAt)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-inline">
                        <span className="text-base font-medium text-fg">{money(o.total)}</span>
                        <OrderStatusPill status={o.status} />
                      </span>
                      <ChevronRight size={16} strokeWidth={1.5} aria-hidden className="shrink-0 text-muted" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </Sheet>
      <OrderSheet
        order={order}
        onClose={() => {
          setOrderId(null);
          setBuyerKey(null);
        }}
        back={buyer ? { label: `Back to ${buyer.name}`, onBack: () => setOrderId(null) } : undefined}
      />
    </PageShell>
  );
}
