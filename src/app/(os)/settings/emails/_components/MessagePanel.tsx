"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { SUBJECT_VISIBLE } from "@/lib/email";
import type { EmailKind, EmailTemplate } from "@/lib/api/types";
import { SettingRow, SettingsSection, controlCls } from "../../_components/SettingsKit";
import { BlockList } from "./BlockList";
import { PlaceholderChips, UnknownPlaceholders } from "./PlaceholderChips";

/**
 * One e-mail's words: the subject, the preheader (the grey line an inbox shows
 * after the subject), and the body as blocks.
 */
export function MessagePanel({
  kind,
  template,
  onChange,
  customised,
  onReset,
  renderedSubject,
}: {
  kind: EmailKind;
  template: EmailTemplate;
  onChange: (patch: Partial<EmailTemplate>) => void;
  customised: boolean;
  onReset: () => void;
  /** The subject as a customer sees it, placeholders filled: its length is what an inbox cuts. */
  renderedSubject: string;
}) {
  const t = useTranslations("emails");
  const subject = useRef<HTMLInputElement>(null);
  const pre = useRef<HTMLInputElement>(null);
  const over = renderedSubject.length > SUBJECT_VISIBLE;
  const empty = !template.subject.trim();

  return (
    <div className="flex flex-col gap-section">
      <SettingsSection title={t("message.envelope")} description={t("message.envelopeDesc")}>
        <SettingRow label={t("message.subject")} layout="stack" error={empty ? t("message.subjectEmpty") : undefined}>
          {({ id, describedBy }) => (
            <div className="flex flex-col gap-tight">
              <input
                ref={subject}
                id={id}
                type="text"
                value={template.subject}
                aria-describedby={describedBy}
                aria-invalid={empty || undefined}
                onChange={(e) => onChange({ subject: e.target.value })}
                className={controlCls(empty)}
              />
              <p className={cn("text-xs tabular-nums", over ? "text-warning" : "text-muted")}>
                {over
                  ? t("message.subjectOver", { visible: SUBJECT_VISIBLE, count: renderedSubject.length })
                  : t("message.subjectFits", { count: renderedSubject.length, visible: SUBJECT_VISIBLE })}
              </p>
              <PlaceholderChips target={subject} value={template.subject} onChange={(v) => onChange({ subject: v })} kind={kind} field={t("message.subject")} />
              <UnknownPlaceholders text={template.subject} />
            </div>
          )}
        </SettingRow>
        <SettingRow label={t("message.preheader")} description={t("message.preheaderDesc")} layout="stack">
          {({ id, describedBy }) => (
            <div className="flex flex-col gap-tight">
              <input ref={pre} id={id} type="text" value={template.preheader} aria-describedby={describedBy} onChange={(e) => onChange({ preheader: e.target.value })} className={controlCls(false)} />
              <PlaceholderChips target={pre} value={template.preheader} onChange={(v) => onChange({ preheader: v })} kind={kind} field={t("message.preheader")} />
              <UnknownPlaceholders text={template.preheader} />
            </div>
          )}
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title={t("message.body")}
        description={t("message.bodyDesc")}
        aside={
          customised ? (
            <Button variant="tertiary" size="sm" icon={<RotateCcw size={14} strokeWidth={1.5} aria-hidden />} onClick={onReset}>
              {t("message.reset")}
            </Button>
          ) : undefined
        }
      >
        <div className="px-card pb-card">
          <BlockList blocks={template.blocks} kind={kind} onChange={(blocks) => onChange({ blocks })} />
        </div>
      </SettingsSection>
    </div>
  );
}
