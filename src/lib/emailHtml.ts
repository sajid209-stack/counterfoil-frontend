/*
 * The customer e-mail, as HTML that survives real inboxes.
 *
 * Every rule here is one an e-mail client forces, not a taste:
 *
 * - **Tables for layout, styles inline.** Gmail strips <style> in some views
 *   and Outlook for Windows renders with Word, which knows tables and little
 *   else. The <style> block only carries progressive extras (phone widths,
 *   dark mode) that degrade to the inline look.
 * - **600px card, fluid below.** The width every client previews at; a phone
 *   gets the full width and smaller padding.
 * - **Bulletproof buttons.** A padded link inside a coloured cell: clickable
 *   everywhere, still a button with images off.
 * - **A hidden preheader**, padded with zero-width joiners so the inbox shows
 *   the operator's line and not the first words of the body.
 * - **Contrast on the button decided from the colour**, so an operator who
 *   picks a pale yellow gets dark text rather than an unreadable button.
 * - **A plain-text twin**, because multipart/alternative is what spam filters
 *   and screen readers expect.
 *
 * Pure: no React, no store. The settings page previews it; the backend renders
 * the same output with real orders.
 */
import QRCode from "qrcode";
import { regionCurrency } from "@/lib/region";
import type { EmailBlock, EmailBrand, EmailButtonAction, EmailKind, EmailTemplate, Operator } from "@/lib/api/types";

/* ── Defaults ─────────────────────────────────────────────────────────────── */

export const EMAIL_KINDS: EmailKind[] = ["confirmation", "reminder", "rescheduled", "cancelled", "refunded", "followUp"];

export const DEFAULT_EMAIL_BRAND: EmailBrand = {
  showLogo: true,
  logoAlign: "left",
  logoHeight: 40,
  accent: "#C2410C",
  background: "#F4F2EE",
  surface: "#FFFFFF",
  text: "#1F2328",
  font: "system",
  corners: "soft",
  buttonStyle: "solid",
  footer: "You're receiving this because you booked with {business}. Questions? Just reply to this e-mail.",
  showAddress: true,
  showContact: true,
  social: [],
  darkMode: true,
};

let seq = 0;
const bid = (t: string) => `blk_${t}_${(seq++).toString(36)}`;
const B = {
  heading: (text: string, align: "left" | "center" = "left"): EmailBlock => ({ id: bid("h"), type: "heading", text, align }),
  text: (text: string): EmailBlock => ({ id: bid("t"), type: "text", text }),
  button: (label: string, action: EmailButtonAction): EmailBlock => ({ id: bid("b"), type: "button", label, action }),
  booking: (): EmailBlock => ({ id: bid("k"), type: "booking" }),
  tickets: (): EmailBlock => ({ id: bid("q"), type: "tickets" }),
  summary: (): EmailBlock => ({ id: bid("s"), type: "summary" }),
  divider: (): EmailBlock => ({ id: bid("d"), type: "divider" }),
};

/** What each e-mail says when the operator has not written it. */
export function defaultEmailTemplate(kind: EmailKind): EmailTemplate {
  switch (kind) {
    case "confirmation":
      return {
        // Short enough that a phone shows all of it (45 characters with a real date).
        subject: "Your tickets for {date}",
        preheader: "Your tickets are inside. Show the QR code at the entrance, nothing to print.",
        blocks: [
          B.heading("You're all set, {firstName}"),
          B.text("Thanks for booking with {business}. Everything you need is below. Show the QR code at the entrance; there's nothing to print."),
          B.booking(),
          B.tickets(),
          B.button("View your tickets", "tickets"),
          B.summary(),
          B.text("Need to change something? Reply to this e-mail and we'll help."),
        ],
      };
    case "reminder":
      return {
        subject: "See you {date} · {business}",
        preheader: "A reminder of your booking at {time}. Your tickets are inside.",
        blocks: [
          B.heading("See you soon, {firstName}"),
          B.text("This is a friendly reminder of your visit on {date}. Please arrive 10 minutes early."),
          B.booking(),
          B.button("View your tickets", "tickets"),
          B.button("Get directions", "directions"),
        ],
      };
    case "rescheduled":
      return {
        subject: "Your booking has moved to {newDate}",
        preheader: "Booking {reference} is now on {newDate}. Your tickets still work.",
        blocks: [
          B.heading("Your booking has moved"),
          B.text("We've changed booking {reference} to {newDate}. Your tickets still work, so there's nothing new to print."),
          B.booking(),
          B.button("View your tickets", "tickets"),
        ],
      };
    case "cancelled":
      return {
        subject: "Booking {reference} is cancelled",
        preheader: "Your booking for {date} has been cancelled.",
        blocks: [
          B.heading("Your booking is cancelled"),
          B.text("We've cancelled booking {reference} for {date}. If you paid, your refund is on its way and we'll e-mail you when it's done."),
          B.booking(),
          B.text("We'd love to see you another day."),
          B.button("Book again", "manage"),
        ],
      };
    case "refunded":
      return {
        subject: "Your refund of {refund} is on its way",
        preheader: "We've refunded {refund} for booking {reference}.",
        blocks: [
          B.heading("Your refund is on its way"),
          B.text("We've refunded {refund} for booking {reference}. It usually reaches you in 5–10 working days, depending on your bank."),
          B.summary(),
        ],
      };
    case "followUp":
      return {
        subject: "How was your visit, {firstName}?",
        preheader: "Tell us how it went. It takes a minute.",
        blocks: [
          B.heading("Thanks for visiting"),
          B.text("We hope you enjoyed {business}. Would you take a minute to tell others how it went? It helps more than you'd think."),
          B.button("Leave a review", "review"),
        ],
      };
  }
}

export const emailBrandOf = (op?: Pick<Operator, "emailBrand"> | null): EmailBrand => ({ ...DEFAULT_EMAIL_BRAND, ...(op?.emailBrand ?? {}) });
export const emailTemplateOf = (op: Pick<Operator, "emailTemplates"> | null | undefined, kind: EmailKind): EmailTemplate =>
  op?.emailTemplates?.[kind] ?? defaultEmailTemplate(kind);
/** Whether the operator has written their own version of this e-mail. */
export const isCustomised = (op: Pick<Operator, "emailTemplates"> | null | undefined, kind: EmailKind) => !!op?.emailTemplates?.[kind];

/** The placeholders an operator can type, and what each becomes. */
export const EMAIL_VARIABLES: { key: string; means: string; kinds?: EmailKind[] }[] = [
  { key: "{firstName}", means: "the guest's first name" },
  { key: "{name}", means: "the guest's full name" },
  { key: "{business}", means: "your business name" },
  { key: "{reference}", means: "the booking reference" },
  { key: "{date}", means: "the visit date" },
  { key: "{time}", means: "the start time" },
  { key: "{count}", means: "how many tickets" },
  { key: "{total}", means: "what was paid" },
  { key: "{code}", means: "the first ticket's code" },
  { key: "{newDate}", means: "the new date", kinds: ["rescheduled"] },
  { key: "{refund}", means: "the amount refunded", kinds: ["refunded"] },
];

/* ── The data an e-mail is filled with ───────────────────────────────────── */

export interface EmailData {
  business: string;
  logo?: string | null;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  customerName: string;
  reference: string;
  /** Display strings, already formatted for the reader. */
  date: string;
  time?: string;
  items: { title: string; when?: string; where?: string; guests?: string }[];
  tickets: { code: string; label: string; qrSrc?: string }[];
  lines: { name: string; qty: number; amount: string }[];
  totals: { label: string; amount: string; strong?: boolean }[];
  total: string;
  refund?: string;
  newDate?: string;
  links: Record<Exclude<EmailButtonAction, "url">, string>;
  lang?: string;
  /** The platform the e-mail is sent through, for the "Sent with" mark at
   *  the foot. Absolute URLs: an inbox has no base to resolve a path against. */
  platform?: { name: string; logo: string; logoDark: string; href: string };
}

/** Where Counterfoil's own assets live, absolute, for e-mails. */
export const PLATFORM_ORIGIN = "https://counterfoil-frontend.vercel.app";
export const COUNTERFOIL_PLATFORM: NonNullable<EmailData["platform"]> = {
  name: "Counterfoil",
  logo: `${PLATFORM_ORIGIN}/logo-counterfoil.png`,
  logoDark: `${PLATFORM_ORIGIN}/logo-counterfoil-dark.png`,
  href: "https://counterfoil.app",
};

/** A QR code as an image source. In the browser preview it is an SVG data
 *  URI; the backend swaps in a hosted PNG, because Gmail blocks data URIs. */
export function qrDataUri(value: string): string {
  try {
    const qr = QRCode.create(value || " ", { errorCorrectionLevel: "M" });
    const n = qr.modules.size;
    const d = qr.modules.data as unknown as Uint8Array;
    let path = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[y * n + x]) path += `M${x + 2} ${y + 2}h1v1h-1z`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch {
    return "";
  }
}

/* ── Colour ──────────────────────────────────────────────────────────────── */

const hex = (c: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(c.trim());
  if (!m) return [0, 0, 0];
  const h = m[1].length === 3 ? m[1].replace(/./g, (x) => x + x) : m[1];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const toHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;
const lum = (c: string) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = hex(c);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
/** WCAG contrast between two colours. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** White or ink, whichever reads better on a fill. */
export const textOn = (fill: string) => (contrast(fill, "#FFFFFF") >= contrast(fill, "#111111") ? "#FFFFFF" : "#111111");
const mix = (a: string, b: string, t: number) => {
  const [ar, ag, ab] = hex(a);
  const [br, bg, bb] = hex(b);
  return toHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
};
export const isHex = (c: string) => /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(c.trim());

/* ── Rendering ───────────────────────────────────────────────────────────── */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const FONTS: Record<EmailBrand["font"], string> = {
  system: "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
  serif: "Georgia,'Times New Roman',Times,serif",
  rounded: "'Trebuchet MS','Segoe UI',Tahoma,Arial,sans-serif",
};
const CARD_R: Record<EmailBrand["corners"], number> = { square: 0, soft: 12, round: 20 };
const BTN_R: Record<EmailBrand["corners"], number> = { square: 0, soft: 8, round: 999 };

export function emailVars(data: EmailData): Record<string, string> {
  return {
    business: data.business,
    name: data.customerName,
    firstName: data.customerName.split(/\s+/)[0] || data.customerName,
    reference: data.reference,
    date: data.date,
    time: data.time ?? "",
    count: String(data.tickets.length),
    total: data.total,
    code: data.tickets[0]?.code ?? "",
    newDate: data.newDate ?? data.date,
    refund: data.refund ?? data.total,
  };
}

/** Placeholders filled in; an unknown one stays visible, so a typo shows in the preview. */
const fill = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);

/** Escaped, placeholders filled, **bold** kept, line breaks kept. */
const richText = (text: string, vars: Record<string, string>) =>
  esc(fill(text, vars))
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");

/** Custom HTML loses what could run: scripts, event handlers, javascript: links. */
export function sanitiseHtml(html: string): string {
  return html
    .replace(/<\s*(script|iframe|object|embed|form)[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|iframe|object|embed|form)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"');
}

interface Palette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  tint: string;
  accent: string;
  onAccent: string;
  link: string;
}

function paletteOf(b: EmailBrand, dark: boolean): Palette {
  const accent = isHex(b.accent) ? b.accent : DEFAULT_EMAIL_BRAND.accent;
  if (dark) {
    const surface = "#1C1C1E";
    // On a dark card a dark accent disappears; lift it until it reads.
    let link = accent;
    for (let i = 0; i < 6 && contrast(link, surface) < 4.5; i++) link = mix(link, "#FFFFFF", 0.25);
    // A near-black button on a near-black card is no button: lift it until it stands out.
    // A near-black button on a near-black card is no button: it becomes a
    // light one with dark text, the way dark-mode UIs invert a primary.
    const fill = contrast(accent, surface) < 3 ? "#ECECEC" : accent;
    return { bg: "#111113", surface, text: "#ECECEC", muted: "#A1A1A6", line: "#333336", tint: "#26262A", accent: fill, onAccent: textOn(fill), link };
  }
  const surface = isHex(b.surface) ? b.surface : "#FFFFFF";
  const text = isHex(b.text) ? b.text : "#1F2328";
  let link = accent;
  for (let i = 0; i < 6 && contrast(link, surface) < 4.5; i++) link = mix(link, text, 0.3);
  return {
    bg: isHex(b.background) ? b.background : DEFAULT_EMAIL_BRAND.background,
    surface,
    text,
    muted: mix(text, surface, 0.38),
    line: mix(text, surface, 0.86),
    tint: mix(text, surface, 0.955),
    accent,
    onAccent: textOn(accent),
    link,
  };
}

export interface RenderedEmail {
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

/**
 * One e-mail, rendered. `dark` draws the dark palette inline — for the
 * preview, which cannot make an iframe prefer dark; real inboxes get the
 * light palette plus a `prefers-color-scheme` block when `brand.darkMode`.
 */
export function renderEmail(brand: EmailBrand, template: EmailTemplate, data: EmailData, opts: { dark?: boolean } = {}): RenderedEmail {
  const vars = emailVars(data);
  const p = paletteOf(brand, !!opts.dark);
  const font = FONTS[brand.font] ?? FONTS.system;
  const r = CARD_R[brand.corners] ?? 12;
  const br = BTN_R[brand.corners] ?? 8;
  const subject = fill(template.subject, vars).trim();
  const preheader = fill(template.preheader, vars).trim();
  const text: string[] = [];

  /* The first button in a message is THE action; any after it is secondary
     and drawn as an outline, so two never compete. */
  let buttons = 0;
  const body = template.blocks.map((blk) => renderBlock(blk)).join("");

  function button(label: string, href: string) {
    const solid = brand.buttonStyle === "solid" && buttons++ === 0;
    const bg = solid ? p.accent : "transparent";
    const fg = solid ? p.onAccent : p.link;
    const border = solid ? p.accent : p.link;
    return (
      `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 12px;border-collapse:separate"><tr>` +
      `<td class="cf-btn${solid ? " cf-btn-solid" : ""}"${solid ? ` bgcolor="${bg}"` : ""} style="border-radius:${br}px;background:${bg};${solid ? "" : `border:2px solid ${border};`}">` +
      `<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:${solid ? "15px 28px" : "13px 26px"};font-family:${font};font-size:16px;font-weight:700;line-height:20px;color:${fg};text-decoration:none;border-radius:${br}px;mso-padding-alt:0">${esc(label)}</a>` +
      `</td></tr></table>`
    );
  }

  function renderBlock(blk: EmailBlock): string {
    switch (blk.type) {
      case "heading": {
        const t = fill(blk.text, vars);
        text.push(t.toUpperCase(), "");
        return `<h1 class="cf-text" style="margin:0 0 14px;font-family:${font};font-size:26px;line-height:1.25;font-weight:700;color:${p.text};text-align:${blk.align ?? "left"}">${esc(t)}</h1>`;
      }
      case "text": {
        const paras = blk.text.split(/\n{2,}/).filter((x) => x.trim());
        for (const x of paras) text.push(fill(x, vars).replace(/\*\*/g, ""), "");
        return paras
          .map((x) => `<p class="cf-text" style="margin:0 0 16px;font-family:${font};font-size:16px;line-height:1.6;color:${p.text}">${richText(x, vars)}</p>`)
          .join("");
      }
      case "button": {
        const href = blk.action === "url" ? blk.url || "#" : data.links[blk.action];
        const label = fill(blk.label, vars);
        text.push(`${label}: ${href}`, "");
        return button(label, href);
      }
      case "booking": {
        if (!data.items.length) return "";
        const rows = data.items
          .map((it, i) => {
            const facts = [it.when, it.where, it.guests].filter(Boolean) as string[];
            text.push(it.title, ...facts.map((f) => `  ${f}`));
            return (
              `<tr><td style="padding:${i ? "14px" : "0"} 0 0;${i ? `border-top:1px solid ${p.line};` : ""}">` +
              `<p class="cf-text" style="margin:0 0 4px;font-family:${font};font-size:17px;line-height:1.35;font-weight:700;color:${p.text}">${esc(it.title)}</p>` +
              facts.map((f) => `<p class="cf-muted" style="margin:0 0 2px;font-family:${font};font-size:15px;line-height:1.5;color:${p.muted}">${esc(f)}</p>`).join("") +
              `</td></tr>`
            );
          })
          .join("");
        text.push(`Booking ${data.reference}`, "");
        return (
          `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px"><tr>` +
          `<td class="cf-tint" style="background:${p.tint};border-radius:${Math.max(0, r - 4)}px;padding:18px 20px">` +
          `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${rows}` +
          `<tr><td style="padding-top:12px"><p class="cf-muted" style="margin:0;font-family:${font};font-size:13px;line-height:1.4;color:${p.muted}">Booking <span style="font-family:Menlo,Consolas,monospace">${esc(data.reference)}</span></p></td></tr>` +
          `</table></td></tr></table>`
        );
      }
      case "tickets": {
        if (!data.tickets.length) return "";
        const cells = data.tickets
          .map((tk) => {
            text.push(`${tk.label}: ${tk.code}`);
            return (
              `<tr><td align="center" style="padding:0 0 18px">` +
              (tk.qrSrc ? `<img src="${esc(tk.qrSrc)}" width="148" height="148" alt="QR code for ticket ${esc(tk.code)}" style="display:block;width:148px;height:148px;border:0;background:#ffffff;border-radius:6px">` : "") +
              `<p class="cf-text" style="margin:8px 0 0;font-family:${font};font-size:14px;font-weight:700;line-height:1.4;color:${p.text}">${esc(tk.label)}</p>` +
              `<p class="cf-muted" style="margin:2px 0 0;font-family:Menlo,Consolas,monospace;font-size:13px;line-height:1.4;color:${p.muted}">${esc(tk.code)}</p>` +
              `</td></tr>`
            );
          })
          .join("");
        text.push("");
        return (
          `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 8px;border:1px dashed ${p.line};border-radius:${Math.max(0, r - 4)}px"><tr><td style="padding:20px 16px 2px">` +
          `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${cells}</table></td></tr></table>`
        );
      }
      case "summary": {
        if (!data.lines.length && !data.totals.length) return "";
        const line = (l: string, a: string, strong = false, top = false) =>
          `<tr><td class="${strong ? "cf-text" : "cf-muted"}" style="padding:6px 0;${top ? `border-top:1px solid ${p.line};` : ""}font-family:${font};font-size:${strong ? 16 : 15}px;line-height:1.4;${strong ? "font-weight:700;" : ""}color:${strong ? p.text : p.muted}">${l}</td>` +
          `<td align="right" class="${strong ? "cf-text" : "cf-muted"}" style="padding:6px 0;${top ? `border-top:1px solid ${p.line};` : ""}font-family:${font};font-size:${strong ? 16 : 15}px;line-height:1.4;white-space:nowrap;${strong ? "font-weight:700;" : ""}color:${strong ? p.text : p.muted}">${a}</td></tr>`;
        const rows =
          data.lines.map((l) => line(`${esc(l.name)} <span style="white-space:nowrap">× ${l.qty}</span>`, esc(l.amount))).join("") +
          data.totals.map((tt, i) => line(esc(tt.label), esc(tt.amount), !!tt.strong, i === 0)).join("");
        for (const l of data.lines) text.push(`${l.name} x ${l.qty}  ${l.amount}`);
        for (const tt of data.totals) text.push(`${tt.label}  ${tt.amount}`);
        text.push("");
        return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 20px">${rows}</table>`;
      }
      case "image": {
        if (!blk.src) return "";
        const img = `<img src="${esc(blk.src)}" alt="${esc(blk.alt)}" width="520" style="display:block;width:100%;max-width:520px;height:auto;border:0;border-radius:${Math.max(0, r - 4)}px">`;
        return `<div style="margin:0 0 20px">${blk.href ? `<a href="${esc(blk.href)}" target="_blank">${img}</a>` : img}</div>`;
      }
      case "divider":
        return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 24px"><tr><td style="border-top:1px solid ${p.line};font-size:0;line-height:0">&nbsp;</td></tr></table>`;
      case "spacer": {
        const h = blk.size === "sm" ? 12 : blk.size === "lg" ? 40 : 24;
        return `<div style="height:${h}px;line-height:${h}px;font-size:0">&nbsp;</div>`;
      }
      case "html":
        return `<div class="cf-text" style="font-family:${font};font-size:16px;line-height:1.6;color:${p.text}">${sanitiseHtml(fill(blk.html, vars))}</div>`;
    }
  }

  // ── header, footer ─────────────────────────────────────────────────────
  const align = brand.logoAlign === "center" ? "center" : "left";
  const h = Math.max(24, Math.min(80, brand.logoHeight || 40));
  const header =
    brand.showLogo && data.logo
      ? /* On a dark background a dark logo vanishes, so dark mode sets it on a
           small white tile — the way most brands' dark e-mails handle it. */
        `<span class="cf-logo" style="display:inline-block;${opts.dark ? "background:#ffffff;padding:8px 12px;" : ""}border-radius:${Math.min(br, 10)}px">` +
        `<img src="${esc(data.logo)}" alt="${esc(data.business)}" height="${h}" style="display:block;height:${h}px;width:auto;max-width:240px;border:0"></span>`
      : `<span class="cf-text" style="font-family:${font};font-size:20px;font-weight:700;color:${p.text}">${esc(data.business)}</span>`;

  const contact = brand.showContact ? [data.phone, data.email, data.website].filter(Boolean).join(" · ") : "";
  const social = brand.social.filter((s) => s.label && s.url);
  const footerLines = [
    `<strong style="color:${p.text}" class="cf-text">${esc(data.business)}</strong>`,
    brand.showAddress && data.address ? esc(data.address) : "",
    contact ? esc(contact) : "",
    social.length ? social.map((s) => `<a href="${esc(s.url)}" target="_blank" style="color:${p.link};text-decoration:underline">${esc(s.label)}</a>`).join(" &nbsp;·&nbsp; ") : "",
  ].filter(Boolean);
  const footerNote = brand.footer ? richText(brand.footer, vars) : "";
  /* The platform's mark, last and smallest: a light and a dark logo, the dark
     one shown only where the client honours dark mode (and always in the
     dark preview). 1410×240 artwork, drawn 16px tall. */
  const pf = brand.poweredBy !== false ? data.platform : undefined;
  const pfImg = (src: string, cls: string, show: boolean) =>
    `<img class="${cls}" src="${esc(src)}" alt="${esc(pf!.name)}" height="16" width="94" style="${show ? "display:inline-block" : "display:none;mso-hide:all"};height:16px;width:94px;border:0;vertical-align:middle">`;
  const poweredBy = pf
    ? `<p class="cf-muted" style="margin:22px 0 0;font-family:${font};font-size:12px;line-height:16px;color:${p.muted}">` +
      `<a href="${esc(pf.href)}" target="_blank" style="color:${p.muted};text-decoration:none">` +
      `<span style="vertical-align:middle">Sent with&nbsp;&nbsp;</span>` +
      (opts.dark ? pfImg(pf.logoDark, "cf-pf-dark", true) : pfImg(pf.logo, "cf-pf-light", true) + (brand.darkMode ? pfImg(pf.logoDark, "cf-pf-dark", false) : "")) +
      `</a></p>`
    : "";
  text.push("—", data.business);
  if (brand.showAddress && data.address) text.push(data.address);
  if (contact) text.push(contact);
  for (const s of social) text.push(`${s.label}: ${s.url}`);
  if (brand.footer) text.push("", fill(brand.footer, vars));
  if (pf) text.push("", `Sent with ${pf.name}: ${pf.href}`);

  const darkCss =
    brand.darkMode && !opts.dark
      ? (() => {
          const d = paletteOf(brand, true);
          return `@media (prefers-color-scheme: dark){.cf-bg{background:${d.bg}!important}.cf-surface{background:${d.surface}!important}.cf-text{color:${d.text}!important}.cf-muted{color:${d.muted}!important}.cf-tint{background:${d.tint}!important}.cf-link{color:${d.link}!important}.cf-logo{background:#ffffff!important;padding:8px 12px!important}.cf-pf-light{display:none!important}.cf-pf-dark{display:inline-block!important}.cf-btn-solid{background:${d.accent}!important}.cf-btn-solid a{color:${d.onAccent}!important}}` +
            `[data-ogsc] .cf-text{color:${d.text}!important}[data-ogsc] .cf-muted{color:${d.muted}!important}[data-ogsb] .cf-surface{background:${d.surface}!important}[data-ogsb] .cf-bg{background:${d.bg}!important}`;
        })()
      : "";

  const spacer = "&#847;&zwnj;&nbsp;".repeat(60);
  const html =
    `<!doctype html><html lang="${esc(data.lang ?? "en")}" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">` +
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">` +
    `<meta name="format-detection" content="telephone=no,address=no,email=no,date=no">` +
    (brand.darkMode ? `<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">` : `<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">`) +
    `<title>${esc(subject)}</title>` +
    `<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->` +
    `<style>body{margin:0!important;padding:0!important;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}a{color:${p.link}}` +
    `@media only screen and (max-width:620px){.cf-card{width:100%!important}.cf-pad{padding:28px 22px!important}.cf-outer{padding:12px 8px!important}h1{font-size:23px!important}}${darkCss}</style></head>` +
    `<body class="cf-bg" style="margin:0;padding:0;background:${p.bg}">` +
    `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${esc(preheader)}${spacer}</div>` +
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="cf-bg" style="background:${p.bg}"><tr><td align="center" class="cf-outer" style="padding:32px 16px">` +
    `<!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->` +
    `<table role="presentation" class="cf-card" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px">` +
    `<tr><td align="${align}" style="padding:4px 8px 20px">${header}</td></tr>` +
    `<tr><td class="cf-surface cf-pad" style="background:${p.surface};border-radius:${r}px;padding:40px 44px 28px">${body}</td></tr>` +
    `<tr><td align="center" style="padding:24px 24px 8px">` +
    `<p class="cf-muted" style="margin:0 0 6px;font-family:${font};font-size:13px;line-height:1.6;color:${p.muted}">${footerLines.join("<br>")}</p>` +
    (footerNote ? `<p class="cf-muted" style="margin:10px 0 0;font-family:${font};font-size:12px;line-height:1.6;color:${p.muted}">${footerNote}</p>` : "") +
    poweredBy +
    `</td></tr></table>` +
    `<!--[if mso]></td></tr></table><![endif]-->` +
    `</td></tr></table></body></html>`;

  return { subject, preheader, html, text: text.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n" };
}

/* ── Sample data for the editor's preview ────────────────────────────────── */

export function sampleEmailData(
  op: Pick<Operator, "name" | "logo" | "contactPhone" | "contactEmail" | "website"> | null | undefined,
  kind: EmailKind,
  fmt: { money: (minor: number) => string; venue?: { name: string; address?: string } },
): EmailData {
  const codes = ["CF-2026-000123-01", "CF-2026-000123-02"];
  return {
    business: op?.name || "Your business",
    logo: op?.logo ?? null,
    address: fmt.venue?.address ? `${fmt.venue.name}, ${fmt.venue.address}` : fmt.venue?.name,
    phone: op?.contactPhone,
    email: op?.contactEmail,
    website: op?.website,
    customerName: regionCurrency() === "USD" ? "Emily Parker" : "Ayesha Rahman",
    reference: "CF-2026-000123",
    date: "Saturday 12 December",
    time: "2:00 PM",
    items: [{ title: "Planetarium Show", when: "Sat 12 Dec · 2:00 – 2:45 PM", where: fmt.venue?.name, guests: "2 guests · 1 Adult, 1 Child" }],
    tickets: kind === "confirmation" || kind === "reminder" || kind === "rescheduled" ? codes.map((code, i) => ({ code, label: i ? "Child" : "Adult", qrSrc: qrDataUri(code) })) : [],
    lines: [
      { name: "Planetarium Show · Adult", qty: 1, amount: fmt.money(60000) },
      { name: "Planetarium Show · Child", qty: 1, amount: fmt.money(40000) },
    ],
    totals: [
      { label: "VAT 15%", amount: fmt.money(15000) },
      { label: kind === "refunded" ? "Refunded" : "Total paid", amount: fmt.money(115000), strong: true },
    ],
    total: fmt.money(115000),
    refund: fmt.money(115000),
    newDate: "Sunday 13 December at 3:30 PM",
    platform: COUNTERFOIL_PLATFORM,
    links: { tickets: "https://example.com/t/CF-2026-000123", manage: "https://example.com/b/CF-2026-000123", review: "https://example.com/review", directions: "https://maps.google.com" },
  };
}
