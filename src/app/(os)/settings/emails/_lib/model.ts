import {
  CalendarCheck,
  Code,
  Heading,
  Image as ImageIcon,
  Minus,
  MousePointerClick,
  QrCode,
  Receipt,
  MoveVertical,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { EmailBlock, EmailKind, EmailTemplate } from "@/lib/api/types";
import { EMAIL_VARIABLES } from "@/lib/emailHtml";

export type BlockType = EmailBlock["type"];

/** The order the "Add block" list offers them: what people reach for first. */
export const BLOCK_TYPES: BlockType[] = ["text", "heading", "button", "image", "divider", "spacer", "booking", "tickets", "summary", "html"];

export const BLOCK_ICON: Record<BlockType, LucideIcon> = {
  heading: Heading,
  text: Type,
  button: MousePointerClick,
  booking: CalendarCheck,
  tickets: QrCode,
  summary: Receipt,
  image: ImageIcon,
  divider: Minus,
  spacer: MoveVertical,
  html: Code,
};

/** Filled in from the order: nothing to edit on them. */
export const SMART_BLOCKS: BlockType[] = ["booking", "tickets", "summary"];

export const BUTTON_ACTIONS = ["tickets", "manage", "review", "directions", "url"] as const;

// ds-exception: e-mail accent presets are the customer's data, not interface colours
export const ACCENT_SWATCHES = ["#C2410C", "#E11D48", "#7C3AED", "#2563EB", "#0F766E", "#15803D", "#B45309", "#1F2328"];

export const newBlockId = (type: string) => `blk_${type}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function newBlock(type: BlockType): EmailBlock {
  const id = newBlockId(type);
  switch (type) {
    case "heading":
      return { id, type, text: "", align: "left" };
    case "text":
      return { id, type, text: "" };
    case "button":
      return { id, type, label: "", action: "tickets" };
    case "image":
      return { id, type, src: "", alt: "" };
    case "spacer":
      return { id, type, size: "md" };
    case "html":
      return { id, type, html: "" };
    default:
      return { id, type } as EmailBlock;
  }
}

/** A copy of a block with its own id, so the two can be edited apart. */
export const cloneBlock = (b: EmailBlock): EmailBlock => ({ ...b, id: newBlockId(b.type) });

/** Placeholders written in `text` that are not on the list: {nmae}. */
export function unknownPlaceholders(text: string): string[] {
  const known = new Set(EMAIL_VARIABLES.map((v) => v.key.slice(1, -1)));
  const seen: string[] = [];
  for (const m of text.matchAll(/\{(\w+)\}/g)) if (!known.has(m[1]) && !seen.includes(m[1])) seen.push(m[1]);
  return seen;
}

/** Every piece of text in a template that can carry a placeholder. */
export function templateTexts(t: EmailTemplate): string[] {
  const out = [t.subject, t.preheader];
  for (const b of t.blocks) {
    if (b.type === "heading" || b.type === "text") out.push(b.text);
    if (b.type === "button") out.push(b.label);
  }
  return out;
}

/** Ids are minted per copy, so "same as the default" has to ignore them. */
const strip = (t: EmailTemplate) => JSON.stringify({ s: t.subject, p: t.preheader, b: t.blocks.map((x) => ({ ...x, id: undefined })) });
export const sameContent = (a: EmailTemplate, b: EmailTemplate) => strip(a) === strip(b);

export const isHttpUrl = (v: string) => /^https?:\/\/\S+\.\S+/i.test(v.trim());

/** Placeholders a given e-mail can use: some only make sense in one message. */
export const variablesFor = (kind: EmailKind) => EMAIL_VARIABLES.filter((v) => !v.kinds || v.kinds.includes(kind));
