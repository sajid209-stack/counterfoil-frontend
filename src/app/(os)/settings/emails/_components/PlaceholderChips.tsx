"use client";

import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import type { EmailKind } from "@/lib/api/types";
import { unknownPlaceholders, variablesFor } from "../_lib/model";

type Field = HTMLInputElement | HTMLTextAreaElement;

/**
 * The words a field can carry, as chips under it. Pressing one puts it where
 * the caret is — not at the end — and puts the caret back after it, so the
 * next keystroke belongs where the person expects it.
 */
export function PlaceholderChips({
  target,
  value,
  onChange,
  kind,
  field,
  brandOnly = false,
}: {
  target: React.RefObject<Field | null>;
  value: string;
  onChange: (next: string) => void;
  /** Which e-mail the text is in; some placeholders belong to one message. */
  kind: EmailKind;
  /** The field's own name, so three identical chips are not read out three times. */
  field: string;
  /** The footer is shared by every e-mail, so it only offers what all of them know. */
  brandOnly?: boolean;
}) {
  const t = useTranslations("emails");
  const items = variablesFor(kind).filter((v) => !brandOnly || !v.kinds);

  const insert = (token: string) => {
    const el = target.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + token + value.slice(end));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  return (
    <div role="group" aria-label={t("chips.group", { field })} className="flex flex-wrap gap-inline">
      {items.map((v) => {
        const name = v.key.slice(1, -1);
        const means = t(`ph.${name}`);
        return (
          <button
            key={v.key}
            type="button"
            title={means}
            onClick={() => insert(v.key)}
            aria-label={t("chips.insert", { placeholder: v.key, means, field })}
            className="inline-flex min-h-11 items-center gap-inline rounded-sm bg-muted-wash px-comfortable text-xs transition-colors duration-quick hover:bg-line md:min-h-8"
          >
            <Plus size={12} strokeWidth={1.75} aria-hidden className="text-muted" />
            <code className="font-mono text-fg">{v.key}</code>
          </button>
        );
      })}
    </div>
  );
}

/** "{nmae} isn't a placeholder" — drawn under the field, so a typo is caught
 *  before it reaches a customer's inbox. */
export function UnknownPlaceholders({ text }: { text: string }) {
  const t = useTranslations("emails");
  const unknown = unknownPlaceholders(text);
  if (unknown.length === 0) return null;
  return (
    <p role="status" className="text-xs text-warning">
      {unknown.map((u) => t("chips.unknown", { placeholder: `{${u}}` })).join(" ")}
    </p>
  );
}
