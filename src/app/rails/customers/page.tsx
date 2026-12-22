"use client";

import { useMemo, useState } from "react";
import { EmptyState, FilterSearch, PageShell, Pagination, Sheet, Button } from "@/components/ui";
import { Initials, KeyValues, Panel, Row, Rows } from "../_components/kit";
import { ORDERS, buyers, venueById, type Buyer } from "../_lib/data";
import { ago, money, when } from "../_lib/format";
import { OrderSheet, OrderStatusPill } from "../_parts/OrderSheet";

const PAGE_SIZE = 20;
const ALL = buyers();

const venueNames = (b: Buyer) => b.venues.map((id) => venueById(id)?.name ?? "Venue").join(", ");
const ordersText = (b: Buyer) => `${b.orders} ${b.orders === 1 ? "order" : "orders"}, ${b.paidOrders} paid`;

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

  return (
    <PageShell
      title="Customers"
      description="Buyers who booked through Turfly. Turfly keeps their full details; Rails shows a name and a masked phone, and never adds them to a venue’s own customer list."
    >
      <div className="flex flex-col gap-section">
        <div className="flex flex-wrap items-center justify-between gap-section">
          <FilterSearch
            value={q}
            onChange={(v) => {
              setQ(v);
              setPage(1);
            }}
            placeholder="Search name or phone"
            aria-label="Search buyers by name or phone"
          />
          <p className="text-sm text-muted">
            {rows.length.toLocaleString("en-IN")} {rows.length === 1 ? "buyer" : "buyers"}
          </p>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="No buyers match"
            message="Check the spelling, or search for fewer letters."
            action={
              <Button variant="secondary" onClick={() => setQ("")}>
                Clear search
              </Button>
            }
          />
        ) : (
          <Panel>
            <Rows label="Customers">
              {pageRows.map((b) => (
                <Row
                  key={b.key}
                  leading={<Initials name={b.name} />}
                  title={b.name}
                  meta={`${b.phone} · ${b.orders} ${b.orders === 1 ? "order" : "orders"}`}
                  trailing={
                    <>
                      <span className="text-base font-medium text-fg">{money(b.spent)}</span>
                      <span className="text-sm text-muted">{ago(b.lastAt)}</span>
                    </>
                  }
                  onClick={() => setBuyerKey(b.key)}
                />
              ))}
            </Rows>
          </Panel>
        )}
        <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
      </div>

      <Sheet side open={!!sheetBuyer} onClose={() => setBuyerKey(null)} title={buyer?.name ?? "Buyer"} closeLabel="Close buyer">
        {buyer && (
          <div className="flex flex-col gap-major px-gutter pb-major pt-section">
            <KeyValues
              items={[
                { key: "phone", label: "Phone", value: buyer.phone },
                { key: "spent", label: "Spent", value: money(buyer.spent) },
                { key: "orders", label: "Orders", value: ordersText(buyer) },
                { key: "last", label: "Last order", value: ago(buyer.lastAt) },
                { key: "venues", label: "Venues", value: venueNames(buyer) },
              ]}
            />
            <p className="text-sm text-muted">Turfly keeps the full record. Venue staff see a name and a masked phone.</p>
            <section className="flex flex-col gap-comfortable">
              <h3 className="text-md font-semibold text-fg">Orders</h3>
              <Rows label="Orders" className="-mx-gutter">
                {buyerOrders.map((o) => (
                  <Row
                    key={o.id}
                    title={o.number}
                    meta={`${venueById(o.venueId)?.name} · ${when(o.placedAt)}`}
                    trailing={
                      <>
                        <span className="text-base font-medium text-fg">{money(o.total)}</span>
                        <OrderStatusPill status={o.status} />
                      </>
                    }
                    onClick={() => setOrderId(o.id)}
                  />
                ))}
              </Rows>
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
