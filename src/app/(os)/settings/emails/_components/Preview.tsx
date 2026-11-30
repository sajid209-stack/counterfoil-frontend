"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Code2, Download, Monitor, Moon, Send, Smartphone, Sun } from "lucide-react";
import { Button, SegmentedControl, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { RenderedEmail } from "@/lib/emailHtml";

type View = "email" | "text";
type Device = "desktop" | "phone";
type Mode = "light" | "dark";

/**
 * The e-mail as a customer would meet it: an inbox row first (who, subject,
 * the preview line — which is all most people decide on), then the message
 * itself in a sandboxed frame at a desktop or a phone width, in light or dark,
 * or as the plain-text twin that spam filters and screen readers use.
 *
 * The frame has no scripts and no navigation: it is a picture of the HTML, and
 * the HTML is exactly what "Copy HTML" and "Download" hand over.
 */
export function Preview({
  renderFor,
  from,
  kindName,
  fileBase,
  onSendTest,
  className,
}: {
  renderFor: (dark: boolean) => RenderedEmail;
  from: string;
  kindName: string;
  fileBase: string;
  onSendTest: () => void;
  className?: string;
}) {
  const t = useTranslations("emails");
  const toast = useToast();
  const [view, setView] = useState<View>("email");
  const [device, setDevice] = useState<Device>("desktop");
  const [mode, setMode] = useState<Mode>("light");

  const light = useMemo(() => renderFor(false), [renderFor]);
  const dark = useMemo(() => renderFor(true), [renderFor]);
  const shown = mode === "dark" ? dark : light;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(light.html);
      toast.success(t("preview.copied"));
    } catch {
      toast.error(t("preview.copyFailed"));
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([light.html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileBase}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success(t("preview.downloaded", { file: `${fileBase}.html` }));
  };

  const initial = (from.trim()[0] ?? "?").toUpperCase();

  return (
    <section aria-label={t("preview.title")} className={cn("flex min-h-0 min-w-0 flex-col gap-comfortable", className)}>
      <div className="flex flex-wrap items-center justify-between gap-tight">
        <div className="min-w-0">
          <h2 className="text-md font-semibold text-fg">{t("preview.title")}</h2>
          <p className="truncate text-xs text-muted">{kindName}</p>
        </div>
        <div className="flex flex-wrap gap-tight">
          <Button variant="secondary" size="sm" icon={<Send size={14} strokeWidth={1.5} aria-hidden />} onClick={onSendTest}>
            <span className="max-sm:sr-only">{t("preview.sendTest")}</span>
          </Button>
          <Button variant="secondary" size="sm" icon={<Code2 size={14} strokeWidth={1.5} aria-hidden />} onClick={copy}>
            <span className="max-sm:sr-only">{t("preview.copy")}</span>
          </Button>
          <Button variant="secondary" size="sm" icon={<Download size={14} strokeWidth={1.5} aria-hidden />} onClick={download}>
            <span className="max-sm:sr-only">{t("preview.download")}</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-tight">
        <SegmentedControl
            tone="neutral"
          size="sm"
          aria-label={t("preview.view")}
          value={view}
          onChange={(v) => setView(v as View)}
          options={[
            { value: "email", label: t("preview.email") },
            { value: "text", label: t("preview.plain") },
          ]}
        />
        {view === "email" && (
          <>
            <SegmentedControl
            tone="neutral"
              size="sm"
              aria-label={t("preview.width")}
              value={device}
              onChange={(v) => setDevice(v as Device)}
              options={[
                { value: "desktop", label: <span className="max-sm:sr-only">{t("preview.desktop")}</span>, icon: <Monitor size={14} strokeWidth={1.5} aria-hidden /> },
                { value: "phone", label: <span className="max-sm:sr-only">{t("preview.phone")}</span>, icon: <Smartphone size={14} strokeWidth={1.5} aria-hidden /> },
              ]}
            />
            <SegmentedControl
            tone="neutral"
              size="sm"
              aria-label={t("preview.mode")}
              value={mode}
              onChange={(v) => setMode(v as Mode)}
              options={[
                { value: "light", label: <span className="max-sm:sr-only">{t("preview.light")}</span>, icon: <Sun size={14} strokeWidth={1.5} aria-hidden /> },
                { value: "dark", label: <span className="max-sm:sr-only">{t("preview.dark")}</span>, icon: <Moon size={14} strokeWidth={1.5} aria-hidden /> },
              ]}
            />
          </>
        )}
      </div>

      {/* The inbox row: what somebody sees before they open it. */}
      <div className="flex items-start gap-comfortable rounded-control border border-line bg-card px-comfortable py-comfortable">
        <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-subtle text-sm font-semibold text-fg-secondary">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-tight">
            <span className="truncate text-sm font-semibold text-fg">{from}</span>
            <span className="shrink-0 text-xs text-muted">{t("preview.now")}</span>
          </div>
          <p className="truncate text-sm text-fg">{shown.subject}</p>
          <p className="truncate text-xs text-muted">{shown.preheader}</p>
        </div>
      </div>

      <div className="min-h-0 flex-1 rounded-card bg-muted-wash p-tight">
        {view === "text" ? (
          <pre className="h-full overflow-auto whitespace-pre-wrap break-words rounded-control bg-card p-section font-mono text-xs leading-relaxed text-fg">{shown.text}</pre>
        ) : (
          <div className={cn("mx-auto h-full w-full", device === "phone" ? "max-w-[375px]" : "max-w-[680px]")}>
            <iframe
              title={t("preview.frame", { subject: shown.subject })}
              srcDoc={shown.html}
              sandbox=""
              className="block h-full w-full rounded-control border border-line bg-card"
            />
          </div>
        )}
      </div>
    </section>
  );
}
