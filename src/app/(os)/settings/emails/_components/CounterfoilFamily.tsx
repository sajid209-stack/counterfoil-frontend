"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { CircleCheck, Mail } from "lucide-react";
import { Notice, SegmentedControl, Select } from "@/components/ui";
import { cn } from "@/lib/cn";
import { XL, useMediaQuery } from "@/lib/useMedia";
import { SYSTEM_EMAIL_GROUPS, renderSystemEmail, sampleSystemData, type SystemEmailKind } from "@/lib/systemEmails";
import { Preview } from "./Preview";
import { SendTestModal } from "./SendTestModal";

/**
 * The e-mails Counterfoil itself sends — account, security, team.
 *
 * Read-only by design: the company writes and sends them, so there is nothing
 * to edit and no SaveBar. They sit here so an operator knows what their team
 * will receive. The layout is the customer family's (list left, preview right;
 * a List | Preview switch on a phone) so the two read as one tool.
 */
export function CounterfoilFamily({ operatorName, defaultTo }: { operatorName: string; defaultTo: string }) {
  const t = useTranslations("emails");
  const wide = useMediaQuery(XL, true);
  const [kind, setKind] = useState<SystemEmailKind>("welcome");
  const [tab, setTab] = useState<"list" | "preview">("list");
  const [testing, setTesting] = useState(false);

  const name = t(`system.kinds.${kind}.name`);
  const renderFor = useCallback(
    (dark: boolean) => renderSystemEmail(kind, sampleSystemData(operatorName || undefined), { dark }),
    [kind, operatorName],
  );

  const picker = wide ? (
    <nav aria-label={t("system.listLabel")} className="card-surface p-tight">
      <div role="radiogroup" aria-label={t("system.listLabel")} className="flex flex-col gap-tight">
        {SYSTEM_EMAIL_GROUPS.map((g) => (
          <section key={g.key} aria-labelledby={`sys-group-${g.key}`} className="flex flex-col gap-inline">
            <h3 id={`sys-group-${g.key}`} className="px-comfortable pt-tight text-xs font-semibold uppercase tracking-wide text-muted">
              {t(`system.groups.${g.key}`)}
            </h3>
            <ul className="flex flex-col gap-inline">
              {g.kinds.map((k) => {
                const sel = k === kind;
                return (
                  <li key={k}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      onClick={() => setKind(k)}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-comfortable rounded-control px-comfortable text-left text-sm transition-colors duration-quick",
                        sel ? "bg-ember-wash font-medium text-fg ring-1 ring-inset ring-ember" : "text-fg hover:bg-muted-wash",
                      )}
                    >
                      <span aria-hidden className={cn("shrink-0", sel ? "text-brand-foreground" : "text-muted")}>
                        <Mail size={16} strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{t(`system.kinds.${k}.name`)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  ) : (
    <div className="flex flex-col gap-tight">
      <span id="sys-picker-label" className="text-sm font-medium text-fg">
        {t("system.listLabel")}
      </span>
      <Select
        aria-labelledby="sys-picker-label"
        value={kind}
        onChange={(v) => setKind(v as SystemEmailKind)}
        options={SYSTEM_EMAIL_GROUPS.flatMap((g) =>
          g.kinds.map((k) => ({ value: k, label: t(`system.kinds.${k}.name`), group: t(`system.groups.${g.key}`) })),
        )}
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-section">
      <Notice tone="info">{t("system.note")}</Notice>

      <div className="xl:hidden">
        <SegmentedControl
          fullWidth
          aria-label={t("system.tabsLabel")}
          value={tab}
          onChange={(v) => setTab(v as "list" | "preview")}
          options={[
            { value: "list", label: t("system.tabsList") },
            { value: "preview", label: t("system.tabsPreview") },
          ]}
        />
      </div>

      <div className="flex flex-col gap-section xl:flex-row xl:gap-major">
        <div className={cn("min-w-0 flex-col gap-section xl:flex xl:w-[420px] xl:shrink-0 xl:self-start", tab === "list" ? "flex" : "hidden")}>
          {picker}
          <div className="card-surface flex flex-col gap-tight p-card">
            <p className="flex items-center gap-tight text-xs font-semibold uppercase tracking-wide text-muted">
              <CircleCheck size={14} strokeWidth={1.75} aria-hidden className="shrink-0" />
              {t("system.whenTitle")}
            </p>
            <p className="text-sm text-fg">{t(`system.kinds.${kind}.when`)}</p>
          </div>
        </div>

        <div className={cn("min-w-0 xl:block xl:flex-1", tab === "preview" ? "block" : "hidden")}>
          <Preview
            renderFor={renderFor}
            from={t("system.from")}
            kindName={name}
            fileBase={`counterfoil-${kind}`}
            onSendTest={() => setTesting(true)}
            className="h-[max(32rem,75dvh)] xl:sticky xl:top-4 xl:h-[calc(100dvh-5.5rem)]"
          />
        </div>
      </div>

      <SendTestModal open={testing} onClose={() => setTesting(false)} defaultTo={defaultTo} kindName={name} />
    </div>
  );
}
