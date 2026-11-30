"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, Trash2, Upload } from "lucide-react";
import { Button, Select, SegmentedControl, controlClass, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { fileToStoredImage } from "@/lib/imageUpload";
import type { EmailBlock, EmailKind } from "@/lib/api/types";
import { BLOCK_ICON, BLOCK_TYPES, BUTTON_ACTIONS, SMART_BLOCKS, cloneBlock, isHttpUrl, newBlock, type BlockType } from "../_lib/model";
import { PlaceholderChips, UnknownPlaceholders } from "./PlaceholderChips";

/** One line that says what a block holds, for its collapsed card. */
function useSummary() {
  const t = useTranslations("emails");
  return (b: EmailBlock): string => {
    const clip = (s: string) => (s.length > 64 ? `${s.slice(0, 64)}…` : s);
    switch (b.type) {
      case "heading":
        return b.text.trim() ? clip(b.text) : t("blocks.empty");
      case "text":
        return b.text.trim() ? clip(b.text.replace(/\*\*/g, "").replace(/\s+/g, " ")) : t("blocks.empty");
      case "button":
        return b.label.trim() ? `${clip(b.label)} · ${t(`blocks.action.${b.action}`)}` : t("blocks.empty");
      case "image":
        return b.alt.trim() ? clip(b.alt) : b.src ? t("blocks.imageSet") : t("blocks.empty");
      case "spacer":
        return t(`blocks.size.${b.size}`);
      case "html":
        return b.html.trim() ? clip(b.html.replace(/\s+/g, " ")) : t("blocks.empty");
      default:
        return t("blocks.smart");
    }
  };
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-medium text-fg">
      {children}
    </label>
  );
}

function BlockFields({ block, kind, onChange }: { block: EmailBlock; kind: EmailKind; onChange: (b: EmailBlock) => void }) {
  const t = useTranslations("emails");
  const toast = useToast();
  const text = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLInputElement>(null);
  const label = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pre = `${block.id}-`;

  switch (block.type) {
    case "heading":
      return (
        <div className="flex flex-col gap-comfortable">
          <div className="flex flex-col gap-tight">
            <Label htmlFor={`${pre}text`}>{t("blocks.headingText")}</Label>
            <input ref={heading} id={`${pre}text`} type="text" value={block.text} onChange={(e) => onChange({ ...block, text: e.target.value })} className={controlClass(false)} />
            <PlaceholderChips target={heading} value={block.text} onChange={(text) => onChange({ ...block, text })} kind={kind} field={t("blocks.headingText")} />
            <UnknownPlaceholders text={block.text} />
          </div>
          <div className="flex flex-col gap-tight">
            <span id={`${pre}align`} className="text-sm font-medium text-fg">
              {t("blocks.align")}
            </span>
            <SegmentedControl
              aria-labelledby={`${pre}align`}
              value={block.align ?? "left"}
              onChange={(align) => onChange({ ...block, align: align as "left" | "center" })}
              options={[
                { value: "left", label: t("brand.alignLeft") },
                { value: "center", label: t("brand.alignCenter") },
              ]}
            />
          </div>
        </div>
      );
    case "text":
      return (
        <div className="flex flex-col gap-tight">
          <Label htmlFor={`${pre}text`}>{t("blocks.textLabel")}</Label>
          <textarea
            ref={text}
            id={`${pre}text`}
            rows={5}
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            aria-describedby={`${pre}hint`}
            className={cn(controlClass(false, true), "min-h-28 resize-y leading-relaxed")}
          />
          <p id={`${pre}hint`} className="text-xs text-muted">
            {t("blocks.boldHint", { example: "**bold**" })}
          </p>
          <PlaceholderChips target={text} value={block.text} onChange={(v) => onChange({ ...block, text: v })} kind={kind} field={t("blocks.textLabel")} />
          <UnknownPlaceholders text={block.text} />
        </div>
      );
    case "button": {
      const urlBad = block.action === "url" && !isHttpUrl(block.url ?? "");
      return (
        <div className="flex flex-col gap-comfortable">
          <div className="flex flex-col gap-tight">
            <Label htmlFor={`${pre}label`}>{t("blocks.buttonLabel")}</Label>
            <input ref={label} id={`${pre}label`} type="text" value={block.label} onChange={(e) => onChange({ ...block, label: e.target.value })} className={controlClass(false)} />
            <PlaceholderChips target={label} value={block.label} onChange={(v) => onChange({ ...block, label: v })} kind={kind} field={t("blocks.buttonLabel")} />
            <UnknownPlaceholders text={block.label} />
          </div>
          <div className="flex flex-col gap-tight">
            <Label htmlFor={`${pre}action`}>{t("blocks.buttonAction")}</Label>
            <Select
              id={`${pre}action`}
              value={block.action}
              onChange={(action) => onChange({ ...block, action: action as typeof block.action })}
              options={BUTTON_ACTIONS.map((a) => ({ value: a, label: t(`blocks.action.${a}`), note: t(`blocks.actionNote.${a}`) }))}
            />
          </div>
          {block.action === "url" && (
            <div className="flex flex-col gap-tight">
              <Label htmlFor={`${pre}url`}>{t("blocks.buttonUrl")}</Label>
              <input
                id={`${pre}url`}
                type="url"
                inputMode="url"
                placeholder="https://"
                value={block.url ?? ""}
                aria-invalid={urlBad || undefined}
                onChange={(e) => onChange({ ...block, url: e.target.value })}
                className={controlClass(urlBad)}
              />
              {urlBad && <p className="text-xs text-danger">{t("blocks.urlInvalid")}</p>}
            </div>
          )}
        </div>
      );
    }
    case "image":
      return (
        <div className="flex flex-col gap-comfortable">
          <div className="flex flex-col gap-tight">
            <Label htmlFor={`${pre}src`}>{t("blocks.imageUrl")}</Label>
            <div className="flex flex-wrap gap-tight">
              <input
                id={`${pre}src`}
                type="text"
                value={block.src.startsWith("data:") ? "" : block.src}
                placeholder={block.src.startsWith("data:") ? t("blocks.imageUploaded") : "https://"}
                onChange={(e) => onChange({ ...block, src: e.target.value })}
                className={cn(controlClass(false), "min-w-0 flex-1 basis-48")}
              />
              <input
                ref={file}
                type="file"
                accept="image/*"
                hidden
                aria-label={t("blocks.imageUpload")}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  setBusy(true);
                  try {
                    onChange({ ...block, src: await fileToStoredImage(f, 1200, 0.82) });
                  } catch {
                    toast.error(t("blocks.imageFailed"));
                  } finally {
                    setBusy(false);
                  }
                }}
              />
              <Button variant="secondary" loading={busy} icon={<Upload size={16} strokeWidth={1.5} aria-hidden />} onClick={() => file.current?.click()}>
                {t("blocks.imageUpload")}
              </Button>
            </div>
            <p className="text-xs text-muted">{t("blocks.imageHint")}</p>
          </div>
          {block.src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={block.src} alt="" className="max-h-32 w-auto max-w-full self-start rounded-sm border border-line object-contain" />
          )}
          <div className="flex flex-col gap-tight">
            <Label htmlFor={`${pre}alt`}>{t("blocks.imageAlt")}</Label>
            <input id={`${pre}alt`} type="text" value={block.alt} onChange={(e) => onChange({ ...block, alt: e.target.value })} className={controlClass(false)} />
            <p className="text-xs text-muted">{t("blocks.imageAltHint")}</p>
          </div>
          <div className="flex flex-col gap-tight">
            <Label htmlFor={`${pre}href`}>{t("blocks.imageLink")}</Label>
            <input id={`${pre}href`} type="url" inputMode="url" placeholder="https://" value={block.href ?? ""} onChange={(e) => onChange({ ...block, href: e.target.value })} className={controlClass(false)} />
          </div>
        </div>
      );
    case "spacer":
      return (
        <div className="flex flex-col gap-tight">
          <span id={`${pre}size`} className="text-sm font-medium text-fg">
            {t("blocks.spaceSize")}
          </span>
          <SegmentedControl
            aria-labelledby={`${pre}size`}
            value={block.size}
            onChange={(size) => onChange({ ...block, size: size as "sm" | "md" | "lg" })}
            options={(["sm", "md", "lg"] as const).map((s) => ({ value: s, label: t(`blocks.size.${s}`) }))}
          />
        </div>
      );
    case "html":
      return (
        <div className="flex flex-col gap-tight">
          <Label htmlFor={`${pre}html`}>{t("blocks.htmlLabel")}</Label>
          <textarea
            id={`${pre}html`}
            rows={7}
            spellCheck={false}
            value={block.html}
            onChange={(e) => onChange({ ...block, html: e.target.value })}
            aria-describedby={`${pre}note`}
            className={cn(controlClass(false, true), "min-h-36 resize-y font-mono text-xs leading-relaxed")}
          />
          <p id={`${pre}note`} className="text-xs text-muted">
            {t("blocks.htmlNote")}
          </p>
        </div>
      );
    case "divider":
      return <p className="text-sm text-muted">{t("blocks.dividerNote")}</p>;
    default:
      return <p className="text-sm text-muted">{t("blocks.smartNote")}</p>;
  }
}

/**
 * The e-mail's body as an ordered list of cards. Each card names what it is and
 * opens in place to be edited; a reorder is two buttons per card, so it works
 * from the keyboard and a thumb alike. Booking, tickets and the receipt are
 * "smart" — they fill themselves in from the booking, so they say so and offer
 * nothing to edit.
 */
export function BlockList({ blocks, kind, onChange }: { blocks: EmailBlock[]; kind: EmailKind; onChange: (next: EmailBlock[]) => void }) {
  const t = useTranslations("emails");
  const summary = useSummary();
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [announce, setAnnounce] = useState("");

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setAnnounce(t("blocks.moved", { name: t(`blocks.type.${blocks[i].type}`), pos: j + 1, total: blocks.length }));
  };
  const remove = (i: number) => {
    onChange(blocks.filter((_, j) => j !== i));
    setAnnounce(t("blocks.removed", { name: t(`blocks.type.${blocks[i].type}`) }));
  };
  const duplicate = (i: number) => {
    const copy = cloneBlock(blocks[i]);
    const next = [...blocks];
    next.splice(i + 1, 0, copy);
    onChange(next);
    setOpen(copy.id);
  };
  const add = (type: BlockType) => {
    const b = newBlock(type);
    onChange([...blocks, b]);
    setOpen(SMART_BLOCKS.includes(type) || type === "divider" ? null : b.id);
    setAdding(false);
  };

  return (
    <div className="flex flex-col gap-tight">
      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>
      {blocks.length === 0 && <p className="rounded-sm bg-muted-wash px-section py-comfortable text-sm text-muted">{t("blocks.none")}</p>}
      <ol className="flex flex-col gap-tight">
        {blocks.map((b, i) => {
          const Icon = BLOCK_ICON[b.type];
          const expanded = open === b.id;
          const smart = SMART_BLOCKS.includes(b.type);
          return (
            <li key={b.id} className={cn("rounded-control border bg-card", expanded ? "border-strong shadow-sm" : "border-line")}>
              <div className="flex items-center gap-inline pr-tight">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${b.id}-body`}
                  onClick={() => setOpen(expanded ? null : b.id)}
                  className="flex min-h-14 min-w-0 flex-1 items-center gap-comfortable rounded-control px-comfortable py-tight text-left transition-colors duration-quick hover:bg-muted-wash"
                >
                  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-subtle text-fg-secondary">
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-tight text-sm font-medium text-fg">
                      {t(`blocks.type.${b.type}`)}
                      {smart && <span className="rounded-sm bg-muted-wash px-tight text-xs font-normal text-muted">{t("blocks.smartTag")}</span>}
                    </span>
                    <span className="block truncate text-xs text-muted">{summary(b)}</span>
                  </span>
                  <ChevronDown size={16} strokeWidth={1.5} aria-hidden className={cn("shrink-0 text-muted transition-transform duration-quick", expanded && "rotate-180")} />
                </button>
                <div className="flex shrink-0">
                  <Button variant="tertiary" size="icon" disabled={i === 0} aria-label={t("blocks.up", { name: t(`blocks.type.${b.type}`) })} onClick={() => move(i, -1)} icon={<ArrowUp size={16} strokeWidth={1.5} aria-hidden />} />
                  <Button variant="tertiary" size="icon" disabled={i === blocks.length - 1} aria-label={t("blocks.down", { name: t(`blocks.type.${b.type}`) })} onClick={() => move(i, 1)} icon={<ArrowDown size={16} strokeWidth={1.5} aria-hidden />} />
                </div>
              </div>
              {expanded && (
                <div id={`${b.id}-body`} className="flex flex-col gap-section border-t border-hairline px-comfortable py-section">
                  <BlockFields block={b} kind={kind} onChange={(nb) => onChange(blocks.map((x, j) => (j === i ? nb : x)))} />
                  <div className="flex flex-wrap gap-tight border-t border-hairline pt-comfortable">
                    <Button variant="secondary" size="sm" icon={<Copy size={14} strokeWidth={1.5} aria-hidden />} onClick={() => duplicate(i)}>
                      {t("blocks.duplicate")}
                    </Button>
                    <Button variant="destructive" size="sm" icon={<Trash2 size={14} strokeWidth={1.5} aria-hidden />} onClick={() => remove(i)}>
                      {t("blocks.remove")}
                    </Button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {adding ? (
        <div role="group" aria-label={t("blocks.addTitle")} className="rounded-control border border-line bg-card">
          <div className="flex items-center justify-between px-comfortable pt-comfortable">
            <p className="text-sm font-medium text-fg">{t("blocks.addTitle")}</p>
            <Button variant="tertiary" size="sm" onClick={() => setAdding(false)}>
              {t("blocks.cancel")}
            </Button>
          </div>
          <ul className="grid grid-cols-1 p-tight sm:grid-cols-2">
            {BLOCK_TYPES.map((type) => {
              const Icon = BLOCK_ICON[type];
              return (
                <li key={type}>
                  <button type="button" onClick={() => add(type)} className="flex min-h-14 w-full items-start gap-comfortable rounded-sm p-comfortable text-left transition-colors duration-quick hover:bg-muted-wash">
                    <span aria-hidden className="mt-px flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-subtle text-fg-secondary">
                      <Icon size={16} strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-fg">{t(`blocks.type.${type}`)}</span>
                      <span className="block text-xs leading-relaxed text-muted">{t(`blocks.typeDesc.${type}`)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <Button variant="secondary" fullWidth icon={<Plus size={16} strokeWidth={1.75} aria-hidden />} onClick={() => setAdding(true)}>
          {t("blocks.add")}
        </Button>
      )}
    </div>
  );
}
