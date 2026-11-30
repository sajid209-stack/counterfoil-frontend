"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { CircleCheck, CircleSlash, Palette, Mail } from "lucide-react";
import { Select, StatusPill } from "@/components/ui";
import { cn } from "@/lib/cn";
import { XL, useMediaQuery } from "@/lib/useMedia";
import type { EmailKind } from "@/lib/api/types";
import type { NotificationSettings } from "@/lib/api";
import { EMAIL_KINDS } from "@/lib/emailHtml";

export type Selection = "brand" | EmailKind;

/**
 * Which e-mail you are working on — or the brand they all share.
 *
 * A list rather than a dropdown where there is room, because the point of it
 * is to see at a glance which of the six you have already written (the
 * "Edited" mark) without opening each. Below that width it is one select, with
 * the same mark on its options.
 */
export function MessagePicker({
  value,
  onChange,
  edited,
  brandEdited,
}: {
  value: Selection;
  onChange: (next: Selection) => void;
  edited: ReadonlySet<EmailKind>;
  brandEdited: boolean;
}) {
  const t = useTranslations("emails");
  const wide = useMediaQuery(XL, true);

  if (!wide) {
    return (
      <div className="flex flex-col gap-tight">
        <span id="emails-picker-label" className="text-sm font-medium text-fg">
          {t("picker.label")}
        </span>
        <Select
          aria-labelledby="emails-picker-label"
          value={value}
          onChange={(v) => onChange(v as Selection)}
          options={[
            { value: "brand", label: t("picker.brand"), note: t("picker.brandDesc"), trail: brandEdited ? t("picker.edited") : undefined, group: t("picker.look") },
            ...EMAIL_KINDS.map((k) => ({ value: k, label: t(`kinds.${k}.name`), trail: edited.has(k) ? t("picker.edited") : undefined, group: t("picker.messages") })),
          ]}
        />
      </div>
    );
  }

  const row = (key: Selection, icon: React.ReactNode, name: string, mark: boolean) => {
    const sel = value === key;
    return (
      <li key={key}>
        <button
          type="button"
          role="radio"
          aria-checked={sel}
          onClick={() => onChange(key)}
          className={cn(
            "flex min-h-11 w-full items-center gap-comfortable rounded-control px-comfortable text-left text-sm transition-colors duration-quick",
            sel ? "bg-ember-wash font-medium text-fg ring-1 ring-inset ring-ember" : "text-fg hover:bg-muted-wash",
          )}
        >
          <span aria-hidden className={cn("shrink-0", sel ? "text-brand-foreground" : "text-muted")}>
            {icon}
          </span>
          <span className="min-w-0 flex-1 truncate">{name}</span>
          {mark && <StatusPill tone="neutral">{t("picker.edited")}</StatusPill>}
        </button>
      </li>
    );
  };

  return (
    <nav aria-label={t("picker.label")} className="card-surface p-tight">
      <ul role="radiogroup" aria-label={t("picker.label")} className="flex flex-col gap-inline">
        {row("brand", <Palette size={16} strokeWidth={1.75} />, t("picker.brand"), brandEdited)}
        <li aria-hidden className="mx-comfortable my-inline border-t border-hairline" />
        {EMAIL_KINDS.map((k) => row(k, <Mail size={16} strokeWidth={1.75} />, t(`kinds.${k}.name`), edited.has(k)))}
      </ul>
    </nav>
  );
}

/** When an e-mail goes out, and whether Notifications has it switched on. */
export function WhenSent({ kind, settings }: { kind: EmailKind; settings: NotificationSettings | undefined }) {
  const t = useTranslations("emails");
  const on = settings?.customer[kind]?.email;
  const hours = kind === "reminder" ? settings?.reminderHours : kind === "followUp" ? settings?.followUpHours : undefined;
  const when = kind === "reminder" || kind === "followUp" ? t(`kinds.${kind}.when`, { hours: hours ?? 0 }) : t(`kinds.${kind}.when`);
  const Icon = on === false ? CircleSlash : CircleCheck;
  return (
    <div className="card-surface flex flex-col gap-tight p-card">
      <p className="text-sm text-fg">{when}</p>
      {settings && (
        <p className={cn("flex flex-wrap items-center gap-x-tight gap-y-inline text-sm", on ? "text-muted" : "text-warning")}>
          <Icon size={16} strokeWidth={1.75} aria-hidden className="shrink-0" />
          <span>{on ? t("sent.on") : t("sent.off")}</span>
          <Link href="/settings/notifications" className="font-medium text-brand-foreground underline underline-offset-2">
            {t("sent.change")}
          </Link>
        </p>
      )}
    </div>
  );
}
