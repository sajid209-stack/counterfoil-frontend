"use client";

import { useMemo, useState } from "react";
import { Button, Card, DataTable, EmptyState, FilterSearch, Notice, PageShell, Pagination, Select, Sheet, StatStrip, StatusPill, Switch, type Column } from "@/components/ui";
import { PageToolbar } from "@/components/ui/PageShell";
import { API_CALLS, CREDENTIALS, ERROR_CODES, RAILS_NOW, type ApiCall } from "../../_lib/data";
import { day, timeSec, when } from "../../_lib/format";
import { ApiPath, CodeBlock } from "../_parts/CodeBlock";
import { CopyButton, IdWithCopy } from "../_parts/Copy";
import { DevNav } from "../_parts/DevNav";
import { cn } from "@/lib/cn";

const PAGE_SIZE = 25;
const HOUR = 3_600_000;
const credName = (id: string) => CREDENTIALS.find((c) => c.id === id)?.name ?? "Unknown";
const tail = (id: string) => id.slice(-6);
const tone = (s: number) => (s >= 500 ? "danger" : s >= 400 ? "warning" : "success");
const isError = (c: ApiCall) => c.status >= 400;

function median(xs: number[]) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

function MethodBadge({ method }: { method: ApiCall["method"] }) {
  return <span className="inline-flex w-14 shrink-0 justify-center rounded-control border border-hairline bg-subtle py-inline font-mono text-xs font-medium text-fg">{method}</span>;
}

/** The time a call took, with a thin bar against one second. */
function Took({ ms }: { ms: number }) {
  return (
    <div className="flex min-w-24 flex-col gap-inline">
      <span className="whitespace-nowrap">{ms} ms</span>
      <span aria-hidden className="h-1 w-20 overflow-hidden rounded-full bg-subtle">
        <span className={cn("block h-full rounded-full", ms > 700 ? "bg-warning" : "bg-strong")} style={{ width: `${Math.min(100, (ms / 1000) * 100)}%` }} />
      </span>
    </div>
  );
}

export default function Page() {
  const [cred, setCred] = useState("all");
  const [method, setMethod] = useState("all");
  const [errorsOnly, setErrorsOnly] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return API_CALLS.filter(
      (c) =>
        (cred === "all" || c.credentialId === cred) &&
        (method === "all" || c.method === method) &&
        (!errorsOnly || isError(c)) &&
        (!needle || c.path.toLowerCase().includes(needle) || c.requestId.toLowerCase().includes(needle)),
    );
  }, [cred, method, errorsOnly, q]);

  const stats = useMemo(() => {
    const errors = rows.filter(isError).length;
    const byPath = new Map<string, number[]>();
    for (const c of rows) byPath.set(`${c.method} ${c.path}`, [...(byPath.get(`${c.method} ${c.path}`) ?? []), c.ms]);
    let slow: { path: string; ms: number } | null = null;
    for (const [path, list] of byPath) {
      const avg = Math.round(list.reduce((s, n) => s + n, 0) / list.length);
      if (!slow || avg > slow.ms) slow = { path, ms: avg };
    }
    return { errors, median: median(rows.map((c) => c.ms)), slow };
  }, [rows]);

  const hours = useMemo(() => {
    const buckets = Array.from({ length: 24 }, () => ({ ok: 0, err: 0 }));
    for (const c of rows) {
      const back = Math.floor((RAILS_NOW - Date.parse(c.at)) / HOUR);
      if (back >= 0 && back < 24) buckets[23 - back][isError(c) ? "err" : "ok"] += 1;
    }
    return buckets;
  }, [rows]);
  const peak = Math.max(1, ...hours.map((h) => h.ok + h.err));

  const filtered = cred !== "all" || method !== "all" || errorsOnly || q.trim() !== "";
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const open = API_CALLS.find((c) => c.requestId === openId) ?? null;
  const reset = () => { setCred("all"); setMethod("all"); setErrorsOnly(false); setQ(""); setPage(1); };
  const on = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };

  const columns: Column<ApiCall>[] = [
    {
      key: "time",
      header: "Time",
      render: (c) => (
        <div className="flex flex-col"><span className="whitespace-nowrap">{timeSec(c.at)}</span><span className="text-sm text-muted">{day(c.at)}</span></div>
      ),
    },
    { key: "call", header: "Call", render: (c) => <div className="flex min-w-0 items-center gap-tight"><MethodBadge method={c.method} /><ApiPath path={c.path} /></div> },
    {
      key: "status",
      header: "Status",
      render: (c) => (
        <div className="flex flex-col items-start gap-inline">
          <StatusPill tone={tone(c.status)}>{c.status}</StatusPill>
          {c.errorCode && <span className="font-mono text-xs text-muted">{c.errorCode}</span>}
        </div>
      ),
    },
    { key: "took", header: "Took", render: (c) => <Took ms={c.ms} /> },
    { key: "cred", header: "Credential", render: (c) => <div className="flex flex-col"><span className="whitespace-nowrap">{credName(c.credentialId)}</span><span className="font-mono text-xs text-muted">…{tail(c.credentialId)}</span></div> },
    {
      key: "req",
      header: "Request ID",
      render: (c) => (
        <span className="flex items-center gap-inline" onClick={(e) => e.stopPropagation()}>
          <span className="whitespace-nowrap font-mono text-xs text-muted">{c.requestId}</span>
          <CopyButton text={c.requestId} label="request ID" />
        </span>
      ),
    },
  ];

  return (
    <PageShell title="API calls" description="Your credentials' calls from the last 14 days, newest first. Bodies and query strings aren't kept. Quote the request ID if you contact us about one.">
      <div className="flex flex-col gap-major">
        <DevNav />

        <PageToolbar>
          <div className="flex flex-wrap items-center gap-tight">
            <FilterSearch value={q} onChange={on(setQ)} placeholder="Search path or request ID" aria-label="Search by path or request ID" />
            <Select aria-label="Credential" size="sm" className="w-full sm:w-60" value={cred} onChange={on(setCred)} options={[{ value: "all", label: "All credentials" }, ...CREDENTIALS.map((c) => ({ value: c.id, label: `${c.name} · …${tail(c.id)}` }))]} />
            <Select aria-label="Method" size="sm" className="w-full sm:w-36" value={method} onChange={on(setMethod)} options={[{ value: "all", label: "All methods" }, { value: "GET", label: "GET" }, { value: "POST", label: "POST" }, { value: "DELETE", label: "DELETE" }]} />
            <Switch checked={errorsOnly} onChange={on(setErrorsOnly)} label="Errors only" />
          </div>
        </PageToolbar>

        <StatStrip
          columns={4}
          items={[
            { key: "calls", label: "Calls", value: rows.length.toLocaleString("en-IN"), context: filtered ? `of ${API_CALLS.length} in 14 days` : "In the last 14 days" },
            { key: "errors", label: "Errors", value: `${stats.errors} · ${rows.length ? Math.round((stats.errors / rows.length) * 1000) / 10 : 0}%`, context: "Status 400 and above", tone: stats.errors ? "warning" : undefined },
            { key: "median", label: "Median time", value: `${stats.median} ms` },
            { key: "slow", label: "Slowest path", value: stats.slow ? `${stats.slow.ms} ms` : "–", context: stats.slow ? <span className="break-all font-mono text-xs">{stats.slow.path}</span> : undefined },
          ]}
        />

        <Card title="Calls by hour" actions={<span className="text-sm text-muted">Last 24 hours</span>}>
          {rows.length === 0 ? (
            <p className="text-sm text-muted">Nothing to chart for these filters.</p>
          ) : (
            <div>
              <div role="img" aria-label={`Calls per hour over the last 24 hours. Busiest hour: ${peak} calls.`} className="flex h-20 items-end gap-inline">
                {hours.map((h, i) => (
                  <div key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-px" title={`${h.ok + h.err} calls${h.err ? `, ${h.err} errors` : ""}`}>
                    {h.err > 0 && <span className="block w-full rounded-t-xs bg-danger" style={{ height: `${(h.err / peak) * 100}%` }} />}
                    {h.ok > 0 && <span className={cn("block w-full bg-ember-solid", h.err === 0 && "rounded-t-xs")} style={{ height: `${(h.ok / peak) * 100}%` }} />}
                    {h.ok + h.err === 0 && <span className="block h-px w-full bg-line" />}
                  </div>
                ))}
              </div>
              <div className="mt-tight flex justify-between text-xs text-muted"><span>24 hours ago</span><span>Now</span></div>
            </div>
          )}
        </Card>

        <DataTable
          columns={columns}
          rows={pageRows}
          getRowId={(c) => c.requestId}
          onRowClick={(c) => setOpenId(c.requestId)}
          renderCard={(c) => (
            <div className="flex flex-col gap-tight">
              <div className="flex items-center justify-between gap-section">
                <div className="flex min-w-0 items-center gap-tight"><MethodBadge method={c.method} /><StatusPill tone={tone(c.status)}>{c.status}</StatusPill></div>
                <span className="text-sm text-muted">{c.ms} ms</span>
              </div>
              <ApiPath path={c.path} />
              {c.errorCode && <span className="font-mono text-xs text-muted">{c.errorCode}</span>}
              <p className="text-sm text-muted">{day(c.at)}, {timeSec(c.at)} · {credName(c.credentialId)} …{tail(c.credentialId)}</p>
              <span className="flex items-center gap-inline" onClick={(e) => e.stopPropagation()}>
                <span className="min-w-0 break-all font-mono text-xs text-muted">{c.requestId}</span>
                <CopyButton text={c.requestId} label="request ID" />
              </span>
            </div>
          )}
          minWidth="74rem"
          height="page"
          emptyState={<EmptyState title="No calls match" message="Try another credential, method or search, or turn off Errors only." action={filtered ? <Button variant="secondary" onClick={reset}>Clear filters</Button> : undefined} />}
        />
        <Pagination page={current} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
      </div>

      <CallSheet call={open} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}

function CallSheet({ call: c, onClose }: { call: ApiCall | null; onClose: () => void }) {
  return (
    <Sheet open={!!c} onClose={onClose} side title={c ? `${c.method} ${c.path}` : "Call"} closeLabel="Close call">
      {c && (
        <div className="flex flex-col">
          <section className="flex flex-col gap-section border-b border-hairline px-gutter py-major">
            <div className="flex flex-wrap items-center gap-tight">
              <StatusPill tone={tone(c.status)}>{c.status}</StatusPill>
              <span className="text-sm text-muted">{when(c.at)} · {c.ms} ms</span>
            </div>
            <dl className="grid gap-comfortable">
              <div className="flex flex-col gap-inline"><dt className="text-sm text-muted">Request ID</dt><dd><IdWithCopy value={c.requestId} label="request ID" /></dd></div>
              <div className="flex flex-col gap-inline"><dt className="text-sm text-muted">Path</dt><dd><ApiPath path={c.path} /></dd></div>
              <div className="flex flex-col gap-inline"><dt className="text-sm text-muted">Credential</dt><dd className="text-base text-fg">{credName(c.credentialId)} <span className="font-mono text-xs text-muted">{c.credentialId}</span></dd></div>
              <div className="flex flex-col gap-inline"><dt className="text-sm text-muted">Time</dt><dd className="text-base text-fg">{when(c.at)}, {timeSec(c.at)}</dd></div>
            </dl>
          </section>
          {c.errorCode ? (
            <section className="flex flex-col gap-comfortable px-gutter py-major">
              <h3 className="text-md font-semibold text-fg">{c.errorCode}</h3>
              <Notice tone={c.status >= 500 ? "danger" : "warning"}>{ERROR_CODES[c.errorCode] ?? "This code is not in the guide."}</Notice>
              <p className="text-sm text-muted">When you contact us about this call, quote the request ID.</p>
              <CodeBlock code={c.requestId} label="request ID" caption="Quote this" />
            </section>
          ) : (
            <section className="px-gutter py-major"><p className="text-base text-fg">No error. The call went through.</p></section>
          )}
        </div>
      )}
    </Sheet>
  );
}
