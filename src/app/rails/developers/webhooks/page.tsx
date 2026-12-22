"use client";

import { useMemo, useState } from "react";
import { Eye, Plus, RefreshCw, Send } from "lucide-react";
import {
  Button, Card, Checkbox, ConfirmDialog, DataTable, EmptyState, FormField, Modal, Notice, PageShell, Pagination, Select, Sheet, StatusPill, Switch, useToast, type Column,
} from "@/components/ui";
import { PageToolbar } from "@/components/ui/PageShell";
import {
  DELIVERIES, ENDPOINTS, ORDERS, RAILS_NOW, WEBHOOK_EVENTS, orderById, venueById,
  type WebhookDelivery, type WebhookEndpoint, type WebhookEventName,
} from "../../_lib/data";
import { date, when } from "../../_lib/format";
import { OrderSheet } from "../../_parts/OrderSheet";
import { CodeBlock, MonoChip } from "../_parts/CodeBlock";
import { CodeTabs } from "../_parts/CodeTabs";
import { CopyButton, IdWithCopy } from "../_parts/Copy";
import { DevNav } from "../_parts/DevNav";

const PAGE_SIZE = 15;
const ALL_EVENTS = WEBHOOK_EVENTS.map((e) => e.id);
const STATUS = {
  delivered: { label: "Delivered", tone: "success" },
  retrying: { label: "Retrying", tone: "warning" },
  failed: { label: "Failed", tone: "danger" },
} as const;
const ATTEMPT_OFFSETS_MIN = [0, 1, 5, 30, 120, 360, 720, 1440, 2880];

/** A stable, realistic-looking hex string from a seed: the demo has no real signatures. */
function fakeHex(seed: string, length: number) {
  let h = 2166136261;
  let out = "";
  let s = seed;
  while (out.length < length) {
    for (const ch of s) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619) >>> 0;
    }
    out += h.toString(16).padStart(8, "0");
    s = out.slice(-8) + seed;
  }
  return out.slice(0, length);
}
function randomSecret(tail: string) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(28);
  crypto.getRandomValues(bytes);
  return "whsec_" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("") + tail;
}
const ms = (d: WebhookDelivery) => (d.ms == null ? "–" : d.ms >= 1000 ? `${d.ms / 1000} s` : `${d.ms} ms`);
const response = (d: WebhookDelivery) => (d.responseCode == null ? "No answer" : `${d.responseCode} · ${ms(d)}`);

function bodyFor(d: WebhookDelivery) {
  const o = d.orderId ? orderById(d.orderId) : undefined;
  const body = {
    id: d.eventId,
    event: d.event,
    created: d.at,
    data: o
      ? { order_number: o.number, status: o.status, total: { amount: o.total, currency: "BDT" }, venue_id: o.venueId }
      : {},
  };
  return JSON.stringify(body, null, 2);
}

export default function Page() {
  const toast = useToast();
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>(ENDPOINTS);
  const [adding, setAdding] = useState(false);
  const [rolling, setRolling] = useState<WebhookEndpoint | null>(null);
  const [shown, setShown] = useState<{ endpoint: WebhookEndpoint; secret: string; rolled: boolean } | null>(null);
  const [revealed, setRevealed] = useState<string[]>([]);

  const [event, setEvent] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const rows = useMemo(() => DELIVERIES.filter((d) => (event === "all" || d.event === event) && (status === "all" || d.status === status)), [event, status]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const open = DELIVERIES.find((d) => d.id === openId) ?? null;
  const order = ORDERS.find((o) => o.id === orderId) ?? null;
  const filtered = event !== "all" || status !== "all";

  const toggle = (e: WebhookEndpoint, on: boolean) => {
    setEndpoints((all) => all.map((x) => (x.id === e.id ? { ...x, status: on ? "enabled" : "disabled" } : x)));
    toast.success(on ? "Endpoint enabled. Events are sent to it again." : "Endpoint disabled. Events are not sent to it until you turn it back on.");
  };

  const roll = () => {
    if (!rolling) return;
    const secret = randomSecret(fakeHex(rolling.id + RAILS_NOW, 4));
    const tail = secret.slice(-4);
    setEndpoints((all) => all.map((x) => (x.id === rolling.id ? { ...x, secretTail: tail } : x)));
    setRevealed((r) => [...r.filter((id) => id !== rolling.id), rolling.id]);
    setShown({ endpoint: { ...rolling, secretTail: tail }, secret, rolled: true });
    setRolling(null);
  };
  const reveal = (e: WebhookEndpoint) => {
    setRevealed((r) => [...r, e.id]);
    setShown({ endpoint: e, secret: randomSecret(e.secretTail), rolled: false });
  };

  const columns: Column<WebhookDelivery>[] = [
    { key: "when", header: "When", render: (d) => <span className="whitespace-nowrap">{when(d.at)}</span> },
    { key: "event", header: "Event", render: (d) => <span className="whitespace-nowrap font-mono text-sm">{d.event}</span> },
    {
      key: "order",
      header: "Order",
      render: (d) => {
        const o = d.orderId ? orderById(d.orderId) : undefined;
        return o ? (
          <button type="button" onClick={(e) => { e.stopPropagation(); setOrderId(o.id); }} className="whitespace-nowrap rounded-control font-mono text-sm text-brand-foreground underline-offset-2 hover:underline">
            {o.number}
          </button>
        ) : <span className="text-muted">–</span>;
      },
    },
    { key: "status", header: "Status", render: (d) => <span className="inline-flex whitespace-nowrap"><StatusPill tone={STATUS[d.status].tone}>{STATUS[d.status].label}</StatusPill></span> },
    { key: "attempts", header: "Attempts", render: (d) => <span className="whitespace-nowrap">{d.attempts} of 9</span> },
    { key: "response", header: "Response", render: (d) => <span className="whitespace-nowrap">{response(d)}</span> },
    { key: "eventId", header: "Event ID", render: (d) => <span className="whitespace-nowrap font-mono text-sm text-muted">{d.eventId}</span> },
  ];

  return (
    <PageShell title="Webhooks" description="Rails tells your server when something changes. Every request is signed; the same event can arrive twice.">
      <div className="flex flex-col gap-major">
        <DevNav />

        <section aria-labelledby="endpoints-h" className="flex flex-col gap-section">
          <div className="flex items-center justify-between gap-section">
            <h2 id="endpoints-h" className="text-md font-semibold text-fg">Endpoints</h2>
            <Button variant="secondary" size="sm" icon={<Plus size={16} aria-hidden />} onClick={() => setAdding(true)}>Add endpoint</Button>
          </div>
          {endpoints.length === 0 ? (
            <Card><EmptyState title="No endpoints" message="Add the address on your server that should hear from Rails." action={<Button onClick={() => setAdding(true)}>Add endpoint</Button>} /></Card>
          ) : (
            endpoints.map((e) => (
              <Card key={e.id} as="article" aria-label={e.url}>
                <div className="flex flex-col gap-section">
                  <div className="flex flex-wrap items-start justify-between gap-section">
                    <div className="flex min-w-0 flex-col gap-inline">
                      <span className="flex min-w-0 items-center gap-inline"><span className="min-w-0 break-all font-mono text-base text-fg">{e.url}</span><CopyButton text={e.url} label="endpoint URL" /></span>
                      <span className="text-sm text-muted">Added {date(e.createdAt)}</span>
                    </div>
                    <Switch checked={e.status === "enabled"} onChange={(on) => toggle(e, on)} label={e.status === "enabled" ? "Enabled" : "Disabled"} aria-label={`${e.status === "enabled" ? "Disable" : "Enable"} ${e.url}`} />
                  </div>
                  <div className="flex flex-col gap-inline">
                    <span className="text-sm text-muted">Sends</span>
                    {e.events.length === ALL_EVENTS.length ? <span className="text-base text-fg">All events</span> : <span className="flex flex-wrap gap-inline">{e.events.map((ev) => <MonoChip key={ev}>{ev}</MonoChip>)}</span>}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-section border-t border-hairline pt-section">
                    <div className="flex flex-col gap-inline">
                      <span className="text-sm text-muted">Signing secret</span>
                      <span className="font-mono text-sm text-fg">whsec_••••{e.secretTail}</span>
                    </div>
                    <div className="flex flex-wrap gap-tight">
                      <Button variant="secondary" size="sm" icon={<Eye size={16} aria-hidden />} disabled={revealed.includes(e.id)} onClick={() => reveal(e)}>
                        {revealed.includes(e.id) ? "Already shown" : "Reveal once"}
                      </Button>
                      <Button variant="secondary" size="sm" icon={<RefreshCw size={16} aria-hidden />} onClick={() => setRolling(e)}>Roll secret</Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </section>

        <section aria-labelledby="deliveries-h" className="flex flex-col gap-section">
          <div className="flex flex-col gap-inline">
            <h2 id="deliveries-h" className="text-md font-semibold text-fg">Recent deliveries</h2>
            <p className="text-sm text-muted">Delivered webhooks are kept for 30 days. Open one to see what was sent.</p>
          </div>
          <PageToolbar>
            <div className="flex flex-wrap items-center gap-tight">
              <Select aria-label="Event" size="sm" className="w-full sm:w-56" value={event} onChange={(v) => { setEvent(v); setPage(1); }} options={[{ value: "all", label: "All events" }, ...WEBHOOK_EVENTS.map((e) => ({ value: e.id, label: e.id }))]} />
              <Select aria-label="Status" size="sm" className="w-full sm:w-44" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: "all", label: "All statuses" }, ...Object.entries(STATUS).map(([v, s]) => ({ value: v, label: s.label }))]} />
            </div>
          </PageToolbar>
          <DataTable
            columns={columns}
            rows={pageRows}
            getRowId={(d) => d.id}
            onRowClick={(d) => setOpenId(d.id)}
            renderCard={(d) => {
              const o = d.orderId ? orderById(d.orderId) : undefined;
              return (
                <div className="flex flex-col gap-tight">
                  <div className="flex items-center justify-between gap-section">
                    <span className="min-w-0 break-all font-mono text-sm font-medium text-fg">{d.event}</span>
                    <StatusPill tone={STATUS[d.status].tone}>{STATUS[d.status].label}</StatusPill>
                  </div>
                  <p className="text-sm text-muted">{when(d.at)}{o && <> · <span className="font-mono">{o.number}</span></>}</p>
                  <p className="text-sm text-muted">Attempt {d.attempts} of 9 · {response(d)}</p>
                </div>
              );
            }}
            minWidth="62rem"
            height="page"
            emptyState={
              <EmptyState title="No deliveries match" message="Try another event or status." action={filtered ? <Button variant="secondary" onClick={() => { setEvent("all"); setStatus("all"); setPage(1); }}>Clear filters</Button> : undefined} />
            }
          />
          <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
        </section>

        <Card title="What to do with each event">
          <ul className="divide-y divide-hairline">
            {WEBHOOK_EVENTS.map((e) => (
              <li key={e.id} className="grid gap-inline py-comfortable first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:gap-major">
                <span className="font-mono text-sm text-fg">{e.id}</span>
                <span className="text-base text-fg">{e.doThis}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Check every request">
          <div className="flex flex-col gap-section">
            <p className="max-w-prose text-base text-fg">
              Anyone can post to your address, so check the signature before you act. Sign <span className="font-mono text-sm">{"`${timestamp}.${body}`"}</span> with your signing secret using HMAC-SHA256 and compare it with the <span className="font-mono text-sm">v1</span> value in <span className="font-mono text-sm">Counterfoil-Signature</span>. Refuse anything older than five minutes. Use the raw body, not parsed JSON.
            </p>
            <p className="max-w-prose text-base text-fg">
              The same event can arrive twice. Remember each <span className="font-mono text-sm">Counterfoil-Event-Id</span> and skip repeats.
            </p>
            <CodeTabs label="signature check" tabs={[{ id: "ts", label: "TypeScript", code: TS_SAMPLE }, { id: "py", label: "Python", code: PY_SAMPLE }]} />
          </div>
        </Card>
      </div>

      <DeliverySheet
        delivery={open && !order ? open : null}
        onClose={() => setOpenId(null)}
        onOrder={(id) => setOrderId(id)}
      />
      <OrderSheet
        order={order}
        onClose={() => { setOrderId(null); setOpenId(null); }}
        back={open ? { label: "Back to delivery", onBack: () => setOrderId(null) } : undefined}
      />

      <AddEndpoint
        open={adding}
        onClose={() => setAdding(false)}
        onAdd={(url, events) => {
          const ep: WebhookEndpoint = { id: `we_${endpoints.length + 1}_${fakeHex(url, 4)}`, url, events, status: "enabled", createdAt: new Date(RAILS_NOW).toISOString(), secretTail: fakeHex(url + "tail", 4) };
          setEndpoints((all) => [...all, ep]);
          toast.success("Endpoint added. Reveal its signing secret once to set up your server.");
        }}
      />
      <ConfirmDialog
        open={!!rolling}
        onClose={() => setRolling(null)}
        onConfirm={roll}
        title="Roll the signing secret?"
        message="The old secret stops working immediately. Requests signed with the new one will fail your check until your server has it, so have the new secret ready to deploy."
        confirmLabel="Roll secret"
      />
      <Modal
        open={!!shown}
        onClose={() => setShown(null)}
        title={shown?.rolled ? "New signing secret" : "Signing secret"}
        description={shown ? shown.endpoint.url : undefined}
        footer={<Button onClick={() => setShown(null)}>Done</Button>}
      >
        {shown && (
          <div className="flex flex-col gap-section">
            <Notice tone="warning">Copy it now. It is not shown again; if you lose it, roll the secret.</Notice>
            <div className="flex items-center gap-tight rounded-control border border-hairline bg-subtle py-inline pl-comfortable pr-inline">
              <span className="min-w-0 flex-1 select-all break-all font-mono text-sm text-fg">{shown.secret}</span>
              <CopyButton text={shown.secret} label="signing secret" />
            </div>
          </div>
        )}
      </Modal>
    </PageShell>
  );
}

/* ------------------------------------------------------------------ add endpoint */

function AddEndpoint({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (url: string, events: WebhookEventName[]) => void }) {
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<WebhookEventName[]>(ALL_EVENTS);
  const [tried, setTried] = useState(false);

  let error: string | undefined;
  const v = url.trim();
  if (v) {
    try {
      const u = new URL(v);
      if (u.protocol !== "https:") error = "Use an https address. Rails does not send to plain http.";
    } catch {
      error = "That is not a web address. Use a form like https://api.example.com/hooks/counterfoil.";
    }
  } else if (tried) error = "Enter the address Rails should send events to.";
  const eventError = tried && events.length === 0 ? "Pick at least one event." : undefined;

  const close = () => { onClose(); setUrl(""); setEvents(ALL_EVENTS); setTried(false); };
  const submit = () => {
    setTried(true);
    if (!v || error || events.length === 0) return;
    onAdd(v, ALL_EVENTS.filter((e) => events.includes(e)));
    close();
  };

  return (
    <Modal open={open} onClose={close} title="Add endpoint" description="Rails sends each chosen event to this address, signed with its own secret." size="lg"
      footer={<><Button variant="secondary" onClick={close}>Cancel</Button><Button onClick={submit}>Add endpoint</Button></>}>
      <div className="flex flex-col gap-major">
        <FormField variant="url" label="Endpoint URL" required placeholder="https://api.example.com/hooks/counterfoil" value={url} error={error} onChange={(e) => setUrl(e.target.value)} />
        <fieldset className="flex flex-col gap-tight">
          <legend className="mb-tight text-sm font-medium text-muted">Events</legend>
          {WEBHOOK_EVENTS.map((e) => (
            <Checkbox key={e.id} checked={events.includes(e.id)} onCheckedChange={(on) => setEvents((all) => (on ? [...all, e.id] : all.filter((x) => x !== e.id)))} label={<span className="font-mono text-sm">{e.id}</span>} description={e.doThis} />
          ))}
          {eventError && <p className="text-xs text-danger">{eventError}</p>}
        </fieldset>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ delivery sheet */

function DeliverySheet({ delivery: d, onClose, onOrder }: { delivery: WebhookDelivery | null; onClose: () => void; onOrder: (orderId: string) => void }) {
  const toast = useToast();
  const o = d?.orderId ? orderById(d.orderId) : undefined;
  const body = d ? bodyFor(d) : "";
  const t = d ? Math.floor(Date.parse(d.at) / 1000) : 0;
  const sig = d ? `t=${t},v1=${fakeHex(d.id + d.eventId, 64)}` : "";

  const attempts = d
    ? Array.from({ length: d.attempts }, (_, i) => {
        const at = Date.parse(d.at) + ATTEMPT_OFFSETS_MIN[i] * 60_000;
        const last = i === d.attempts - 1;
        const ok = d.status === "delivered" && last;
        return { n: i + 1, at, code: ok ? 200 : d.status === "failed" ? 500 : 503, took: ok ? d.ms : 10_000, ok };
      })
    : [];

  return (
    <Sheet
      open={!!d}
      onClose={onClose}
      side
      title={d ? d.event : "Delivery"}
      closeLabel="Close delivery"
      footer={
        d ? (
          <Button
            variant="secondary"
            icon={<Send size={16} aria-hidden />}
            onClick={() => toast.success(`Sent again. Check your server for event ${d.eventId}.`)}
          >
            Resend
          </Button>
        ) : undefined
      }
    >
      {d && (
        <div className="flex flex-col">
          <Block title="Summary">
            <div className="flex flex-wrap items-center gap-tight">
              <StatusPill tone={STATUS[d.status].tone}>{STATUS[d.status].label}</StatusPill>
              <span className="text-sm text-muted">{when(d.at)} · attempt {d.attempts} of 9</span>
            </div>
            <dl className="grid gap-comfortable">
              <KV label="Event ID"><IdWithCopy value={d.eventId} label="event ID" /></KV>
              <KV label="Order">
                {o ? <button type="button" onClick={() => onOrder(o.id)} className="w-fit rounded-control font-mono text-sm text-brand-foreground underline-offset-2 hover:underline">{o.number}</button> : <span className="text-muted">None</span>}
                {o && <span className="text-sm text-muted">{venueById(o.venueId)?.name}</span>}
              </KV>
              <KV label="Your server's answer">{response(d)}</KV>
            </dl>
          </Block>
          <Block title="Headers">
            <dl className="grid gap-comfortable">
              <KV label="Counterfoil-Signature"><IdWithCopy value={sig} label="signature header" /></KV>
              <KV label="Counterfoil-Event-Id"><IdWithCopy value={d.eventId} label="event ID header" /></KV>
            </dl>
          </Block>
          <Block title="Body"><CodeBlock code={body} label="body" caption="JSON" /></Block>
          <Block title="Attempts">
            <ol className="flex flex-col divide-y divide-hairline rounded-control border border-hairline">
              {attempts.map((a) => (
                <li key={a.n} className="flex items-center justify-between gap-section px-comfortable py-tight text-sm">
                  <span className="text-fg">{a.n}. {when(new Date(a.at).toISOString())}</span>
                  <span className={a.ok ? "text-success" : "text-danger"}>{a.code} · {a.took! >= 1000 ? `${a.took! / 1000} s` : `${a.took} ms`}</span>
                </li>
              ))}
            </ol>
            {d.status === "retrying" && d.nextAttemptAt && (
              <Notice tone="warning" size="sm">Your server answered 503. The next attempt is {when(d.nextAttemptAt)}.</Notice>
            )}
            {d.status === "failed" && <Notice tone="danger" size="sm">Gave up after 9 attempts over about two days. Fix your server, then use Resend.</Notice>}
          </Block>
        </div>
      )}
    </Sheet>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-comfortable border-t border-hairline px-gutter py-major first:border-t-0">
      <h3 className="text-md font-semibold text-fg">{title}</h3>
      {children}
    </section>
  );
}
function KV({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-inline">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex min-w-0 flex-col gap-inline text-base text-fg">{children}</dd>
    </div>
  );
}

const TS_SAMPLE = `import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_AGE_SECONDS = 5 * 60;

// header: the Counterfoil-Signature value, "t=1766400000,v1=9f2c..."
// rawBody: the request body exactly as received, before any JSON parsing
export function isFromCounterfoil(rawBody: string, header: string, secret: string): boolean {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const timestamp = Number(parts.t);
  if (!timestamp || Math.abs(Date.now() / 1000 - timestamp) > MAX_AGE_SECONDS) return false;

  const expected = createHmac("sha256", secret).update(\`\${timestamp}.\${rawBody}\`).digest();
  const given = Buffer.from(parts.v1 ?? "", "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}`;

const PY_SAMPLE = `import hmac, hashlib, time

MAX_AGE_SECONDS = 5 * 60

# header: the Counterfoil-Signature value, "t=1766400000,v1=9f2c..."
# raw_body: the request body exactly as received (bytes), before any JSON parsing
def is_from_counterfoil(raw_body: bytes, header: str, secret: str) -> bool:
    parts = dict(p.split("=", 1) for p in header.split(","))
    timestamp = int(parts.get("t", "0"))
    if not timestamp or abs(time.time() - timestamp) > MAX_AGE_SECONDS:
        return False

    signed = f"{timestamp}.".encode() + raw_body
    expected = hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, parts.get("v1", ""))`;
