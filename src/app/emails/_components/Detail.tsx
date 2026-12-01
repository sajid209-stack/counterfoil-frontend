"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Code2, Download, Monitor, Moon, Send, ShieldCheck, Smartphone, Sun } from "lucide-react";
import { Button, SegmentedControl, Select, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  FROM,
  FROM_NAME,
  ORDER,
  SYSTEM_EMAIL_GROUPS,
  emailCritical,
  emailName,
  emailTo,
  emailTrigger,
  groupLabel,
  groupOfKind,
  renderKind,
  variablesOf,
  type SystemEmailKind,
} from "../_lib/catalog";
import { SendTest } from "./SendTest";

type View = "email" | "text";
type Device = "desktop" | "phone";
type Mode = "light" | "dark";

function Rail({ kind }: { kind: SystemEmailKind }) {
  return (
    <nav aria-label="All e-mails" className="flex flex-col gap-section">
      {SYSTEM_EMAIL_GROUPS.map((g) => (
        <div key={g.key}>
          <p className="px-comfortable pb-inline text-sm font-semibold text-muted">{groupLabel(g.key).name}</p>
          <ul className="flex flex-col">
            {g.kinds.map((k) => (
              <li key={k}>
                <Link
                  href={`/emails/${k}`}
                  aria-current={k === kind ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center rounded-control px-comfortable text-sm transition-colors duration-quick",
                    k === kind ? "bg-muted-wash font-medium text-fg" : "text-muted hover:bg-muted-wash hover:text-fg",
                  )}
                >
                  <span className="min-w-0 truncate">{emailName(k)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-inline sm:flex-row sm:gap-comfortable">
      <dt className="shrink-0 text-sm text-muted sm:w-28">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-fg">{children}</dd>
    </div>
  );
}

export function Detail({ kind }: { kind: SystemEmailKind }) {
  const router = useRouter();
  const toast = useToast();
  const [view, setView] = useState<View>("email");
  const [device, setDevice] = useState<Device>("desktop");
  const [mode, setMode] = useState<Mode>("light");
  const [testing, setTesting] = useState(false);

  const light = useMemo(() => renderKind(kind, false), [kind]);
  const dark = useMemo(() => renderKind(kind, true), [kind]);
  const shown = mode === "dark" ? dark : light;
  const vars = useMemo(() => variablesOf(kind), [kind]);
  const name = emailName(kind);
  const group = groupOfKind(kind);
  const critical = emailCritical(kind);
  const idx = ORDER.indexOf(kind);
  const prev = idx > 0 ? ORDER[idx - 1] : null;
  const next = idx < ORDER.length - 1 ? ORDER[idx + 1] : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(light.html);
      toast.success("HTML copied.");
    } catch {
      toast.error("Couldn't copy. Use Download instead.");
    }
  };
  const download = () => {
    const file = `counterfoil-${kind}.html`;
    const url = URL.createObjectURL(new Blob([light.html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${file}.`);
  };

  return (
    <div className="flex items-start gap-wide">
      <aside className="no-scrollbar sticky top-20 hidden max-h-[calc(100dvh-6rem)] w-60 shrink-0 overflow-y-auto lg:block">
        <Rail kind={kind} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-major">
        <div className="flex flex-col gap-tight lg:hidden">
          <span id="pick-label" className="text-sm font-medium text-fg">
            E-mail
          </span>
          <Select
            aria-labelledby="pick-label"
            value={kind}
            onChange={(v) => router.push(`/emails/${v}`)}
            options={SYSTEM_EMAIL_GROUPS.flatMap((g) => g.kinds.map((k) => ({ value: k, label: emailName(k), group: groupLabel(g.key).name })))}
          />
        </div>

        <header className="flex flex-col gap-tight">
          <Link href="/emails" className="inline-flex items-center gap-inline text-sm text-muted hover:text-fg">
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden />
            All e-mails
          </Link>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{groupLabel(group).name}</p>
          <div className="flex flex-wrap items-center gap-tight">
            <h1 className="text-xl font-semibold tracking-title text-fg">{name}</h1>
            {critical && (
              <span className="inline-flex items-center gap-inline rounded-full bg-subtle px-tight text-xs font-medium text-fg-secondary">
                <ShieldCheck size={12} strokeWidth={1.75} aria-hidden />
                Security
              </span>
            )}
          </div>
          {critical && <p className="text-sm text-muted">Security e-mails can&apos;t be switched off and never carry marketing.</p>}
        </header>

        <section aria-label="Details" className="card-surface p-card">
          <dl className="flex flex-col gap-comfortable">
            <Meta label="Subject">{light.subject}</Meta>
            <Meta label="Preheader">{light.preheader}</Meta>
            <Meta label="From">{FROM}</Meta>
            <Meta label="To">{emailTo(kind)}</Meta>
            <Meta label="When it's sent">{emailTrigger(kind)}</Meta>
            <Meta label="Variables">
              {vars.length === 0 ? (
                <span className="text-muted">None</span>
              ) : (
                <ul className="flex flex-wrap gap-tight" data-vars>
                  {vars.map((v) => (
                    <li key={v.key} title={`Sample: ${v.sample}`} className="rounded-control bg-subtle px-tight py-inline font-mono text-xs text-fg-secondary">
                      {v.key}
                    </li>
                  ))}
                </ul>
              )}
            </Meta>
          </dl>
        </section>

        <section aria-label="Preview" className="flex flex-col gap-comfortable">
          <div className="flex flex-wrap items-center justify-between gap-tight">
            <h2 className="text-lg font-semibold tracking-title text-fg">Preview</h2>
            <div className="flex flex-wrap gap-tight">
              <Button variant="secondary" size="sm" icon={<Send size={14} strokeWidth={1.5} aria-hidden />} onClick={() => setTesting(true)}>
                Send test
              </Button>
              <Button variant="secondary" size="sm" icon={<Code2 size={14} strokeWidth={1.5} aria-hidden />} onClick={copy}>
                Copy HTML
              </Button>
              <Button variant="secondary" size="sm" icon={<Download size={14} strokeWidth={1.5} aria-hidden />} onClick={download}>
                Download .html
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-tight">
            <SegmentedControl
              tone="neutral"
              size="sm"
              aria-label="View"
              value={view}
              onChange={(v) => setView(v as View)}
              options={[
                { value: "email", label: "E-mail" },
                { value: "text", label: "Plain text" },
              ]}
            />
            {view === "email" && (
              <>
                <SegmentedControl
                  tone="neutral"
                  size="sm"
                  aria-label="Width"
                  value={device}
                  onChange={(v) => setDevice(v as Device)}
                  options={[
                    { value: "desktop", label: "Desktop", icon: <Monitor size={14} strokeWidth={1.5} aria-hidden /> },
                    { value: "phone", label: "Phone", icon: <Smartphone size={14} strokeWidth={1.5} aria-hidden /> },
                  ]}
                />
                <SegmentedControl
                  tone="neutral"
                  size="sm"
                  aria-label="E-mail mode"
                  value={mode}
                  onChange={(v) => setMode(v as Mode)}
                  options={[
                    { value: "light", label: "Light", icon: <Sun size={14} strokeWidth={1.5} aria-hidden /> },
                    { value: "dark", label: "Dark", icon: <Moon size={14} strokeWidth={1.5} aria-hidden /> },
                  ]}
                />
              </>
            )}
          </div>

          <div data-inbox className="flex items-start gap-comfortable rounded-control border border-line bg-card px-comfortable py-comfortable">
            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-subtle text-sm font-semibold text-fg-secondary">
              C
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-tight">
                <span className="truncate text-sm font-semibold text-fg">{FROM_NAME}</span>
                <span className="shrink-0 text-xs text-muted">Now</span>
              </div>
              <p data-inbox-subject className="truncate text-sm text-fg">
                {shown.subject}
              </p>
              <p className="truncate text-xs text-muted">{shown.preheader}</p>
            </div>
          </div>

          <div className="rounded-card bg-muted-wash p-tight">
            {view === "text" ? (
              <pre className="h-[70dvh] overflow-auto whitespace-pre-wrap break-words rounded-control bg-card p-section font-mono text-xs leading-relaxed text-fg">{shown.text}</pre>
            ) : (
              <div className={cn("mx-auto w-full", device === "phone" ? "max-w-[375px]" : "max-w-[680px]")}>
                <iframe
                  title={`${name} preview: ${shown.subject}`}
                  srcDoc={shown.html}
                  sandbox=""
                  className="block h-[75dvh] min-h-[32rem] w-full rounded-control border border-line bg-card"
                />
              </div>
            )}
          </div>
        </section>

        <nav aria-label="Previous and next e-mail" className="grid gap-section border-t border-hairline pt-major sm:grid-cols-2">
          {prev ? (
            <Link href={`/emails/${prev}`} data-prev className="flex min-h-11 flex-col gap-inline rounded-md p-comfortable transition-colors duration-quick hover:bg-muted-wash">
              <span className="flex items-center gap-inline text-sm text-muted">
                <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Previous
              </span>
              <span className="text-md font-semibold text-fg">{emailName(prev)}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/emails/${next}`} data-next className="flex min-h-11 flex-col items-end gap-inline rounded-md p-comfortable text-right transition-colors duration-quick hover:bg-muted-wash">
              <span className="flex items-center gap-inline text-sm text-muted">
                Next <ArrowRight size={14} strokeWidth={1.5} aria-hidden />
              </span>
              <span className="text-md font-semibold text-fg">{emailName(next)}</span>
            </Link>
          )}
        </nav>
      </div>

      <SendTest open={testing} onClose={() => setTesting(false)} name={name} />
    </div>
  );
}
