/*
 * The e-mails COUNTERFOIL sends — to the people who use Counterfoil, not to
 * their customers.
 *
 * An operator's customer e-mails (lib/emailHtml + Settings → E-mails) carry
 * the operator's brand and say what the operator wants. These carry ours, say
 * what the platform needs, and are not editable by an operator: a password
 * reset or a sign-in code is a security message, and its wording is part of
 * how a person recognises a real one from a phishing copy.
 *
 * They follow the conventions every serious platform's account mail shares
 * (Stripe, Linear, Shopify, Notion, GitHub):
 *
 * - **One job per e-mail**, stated in the subject and again as the heading.
 * - **The code or the button first**, above the explanation, because that is
 *   what the reader came for.
 * - **Say how long it lasts** and **what to do if it wasn't you** — every
 *   security mail, every time.
 * - **Never ask for a password**, and say so in the footer, so the real
 *   e-mails teach people what a fake one looks like.
 * - **Name the account and the business**, so someone in three workspaces
 *   knows which one this is about.
 *
 * Rendered by the same inbox-safe engine as the customer e-mails
 * (`renderEmail`), with a fixed Counterfoil brand: ink buttons with white text
 * (the orange fails 4.5:1 behind white text), a thin orange rule as the one
 * brand accent.
 */
import type { EmailBlock, EmailBrand, EmailTemplate } from "@/lib/api/types";
import { PLATFORM_ORIGIN, renderEmail, type EmailData, type RenderedEmail } from "./emailHtml";

export type SystemEmailKind =
  | "welcome"
  | "verifyEmail"
  | "signInCode"
  | "resetPassword"
  | "passwordChanged"
  | "emailChanged"
  | "newDevice"
  | "teamInvite"
  | "posAccount"
  | "accessRemoved";

export const SYSTEM_EMAIL_GROUPS: { key: "account" | "security" | "team"; kinds: SystemEmailKind[] }[] = [
  { key: "account", kinds: ["welcome", "verifyEmail"] },
  { key: "security", kinds: ["signInCode", "resetPassword", "passwordChanged", "emailChanged", "newDevice"] },
  { key: "team", kinds: ["teamInvite", "posAccount", "accessRemoved"] },
];
export const SYSTEM_EMAIL_KINDS: SystemEmailKind[] = SYSTEM_EMAIL_GROUPS.flatMap((g) => g.kinds);

/** When each is sent — shown beside it, so the list doubles as documentation. */
export const SYSTEM_EMAIL_TRIGGER: Record<SystemEmailKind, string> = {
  welcome: "When someone creates a Counterfoil business account",
  verifyEmail: "On sign-up, and whenever an e-mail address needs confirming",
  signInCode: "At sign-in, when two-step verification is on",
  resetPassword: "When someone asks to reset their password",
  passwordChanged: "Right after a password is changed",
  emailChanged: "To the OLD address, when an account's e-mail changes",
  newDevice: "When an account signs in from a device it hasn't used before",
  teamInvite: "When a manager invites someone to the team",
  posAccount: "When a manager gives someone a till (POS) login",
  accessRemoved: "When someone is removed from a business",
};

/* ── The Counterfoil look ─────────────────────────────────────────────────── */

const INK = "#141413";
const EMBER = "#F94A00";
/* The colours the hand-built blocks below draw with — swapped wholesale for
   the dark preview, where an inline ink colour would vanish on the dark card.
   Real inboxes in dark mode get the same swap from the cf-* classes. */
const LIGHT_C = { ink: INK, muted: "#5F5E5A", tint: "#F4F2EE", line: "#E6E3DC", badge: INK, onBadge: "#FFFFFF" };
const DARK_C = { ink: "#ECECEC", muted: "#A1A1A6", tint: "#26262A", line: "#333336", badge: "#ECECEC", onBadge: "#141413" };
let C = LIGHT_C;

export const COUNTERFOIL_EMAIL_BRAND: EmailBrand = {
  showLogo: true,
  logoAlign: "left",
  logoHeight: 26,
  accent: INK,
  background: "#F4F2EE",
  surface: "#FFFFFF",
  text: INK,
  font: "system",
  corners: "soft",
  buttonStyle: "solid",
  footer:
    "You're receiving this because you have a Counterfoil account. Counterfoil will never ask for your password, PIN or a sign-in code by e-mail, phone or chat.",
  showAddress: true,
  showContact: true,
  social: [
    { label: "Help centre", url: "https://counterfoil.app/help" },
    { label: "Privacy", url: "https://counterfoil.app/privacy" },
    { label: "Terms", url: "https://counterfoil.app/terms" },
  ],
  darkMode: true,
  poweredBy: false,
};

/* ── Building blocks only these e-mails need ─────────────────────────────── */

let n = 0;
const id = (t: string) => `sys_${t}_${(n++).toString(36)}`;
const heading = (text: string): EmailBlock => ({ id: id("h"), type: "heading", text });
const text = (t: string): EmailBlock => ({ id: id("t"), type: "text", text: t });
const button = (label: string, url: string): EmailBlock => ({ id: id("b"), type: "button", label, action: "url", url });
const divider = (): EmailBlock => ({ id: id("d"), type: "divider" });
const html = (h: string): EmailBlock => ({ id: id("x"), type: "html", html: h });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The thin orange rule above the heading: the one brand accent. */
const rule = () => html(`<div style="width:40px;height:4px;background:${EMBER};border-radius:2px;margin:0 0 20px;font-size:0;line-height:0">&nbsp;</div>`);

/** A one-time code, big, spaced and selectable — with how long it lasts. */
const code = (value: string, expires: string) =>
  html(
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px"><tr>` +
      `<td align="center" class="cf-tint" style="background:${C.tint};border-radius:10px;padding:22px 12px">` +
      `<div class="cf-text" style="font-family:Menlo,Consolas,'Courier New',monospace;font-size:34px;line-height:40px;font-weight:700;letter-spacing:10px;color:${C.ink}">${esc(value)}</div>` +
      `<div class="cf-muted" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:20px;color:${C.muted};margin-top:6px">${esc(expires)}</div>` +
      `</td></tr></table>`,
  );

/** Label / value rows — the facts of a sign-in or an invitation. */
const facts = (rows: [string, string][]) =>
  html(
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px;border:1px solid ${C.line};border-radius:10px;border-collapse:separate">` +
      rows
        .map(
          ([k, v], i) =>
            `<tr><td class="cf-muted" style="padding:11px 16px;${i ? `border-top:1px solid ${C.line};` : ""}font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:20px;color:${C.muted};width:38%">${esc(k)}</td>` +
            `<td class="cf-text" style="padding:11px 16px;${i ? `border-top:1px solid ${C.line};` : ""}font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:20px;font-weight:600;color:${C.ink}">${esc(v)}</td></tr>`,
        )
        .join("") +
      `</table>`,
  );

/** Numbered next steps, for the welcome. */
const steps = (items: [string, string][]) =>
  html(
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px">` +
      items
        .map(
          ([title, body], i) =>
            `<tr><td valign="top" style="padding:0 14px 16px 0;width:28px"><div style="width:28px;height:28px;border-radius:14px;background:${C.badge};color:${C.onBadge};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;font-weight:700;line-height:28px;text-align:center">${i + 1}</div></td>` +
            `<td valign="top" style="padding:3px 0 16px"><div class="cf-text" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:22px;font-weight:700;color:${C.ink}">${esc(title)}</div>` +
            `<div class="cf-muted" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:21px;color:${C.muted}">${esc(body)}</div></td></tr>`,
        )
        .join("") +
      `</table>`,
  );

/** The security line every sensitive e-mail ends on. */
const notYou = (t: string) =>
  html(
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 8px"><tr>` +
      `<td class="cf-tint cf-text" style="background:${C.tint};border-left:3px solid ${EMBER};border-radius:6px;padding:14px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;line-height:21px;color:${C.ink}">${esc(t)}</td>` +
      `</tr></table>`,
  );

/** A link spelled out under a button, for clients that block buttons. */
const fallback = (url: string) =>
  html(
    `<p class="cf-muted" style="margin:0 0 18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:20px;color:${C.muted}">Button not working? Paste this into your browser:<br><a href="${esc(url)}" style="color:${C.ink};word-break:break-all">${esc(url)}</a></p>`,
  );

/* ── The ten e-mails ─────────────────────────────────────────────────────── */

/** What a system e-mail is filled with. Sample values in `sampleSystemData`. */
export interface SystemEmailData {
  firstName: string;
  email: string;
  business: string;
  inviter: string;
  role: string;
  code: string;
  counter: string;
  device: string;
  location: string;
  when: string;
  newEmail: string;
  link: string;
  appUrl: string;
  tillUrl: string;
}

export function systemEmailTemplate(kind: SystemEmailKind, d: SystemEmailData, dark = false): EmailTemplate {
  C = dark ? DARK_C : LIGHT_C;
  switch (kind) {
    case "welcome":
      return {
        subject: "Welcome to Counterfoil, {firstName}",
        preheader: "Your account for {business} is ready. Here's how to take your first booking.",
        blocks: [
          rule(),
          heading("Welcome to Counterfoil, {firstName}"),
          text(`Your account for **${d.business}** is ready. Counterfoil runs your bookings, tickets, till and reports in one place. Three steps get you to your first sale:`),
          steps([
            ["Add your venue", "Opening hours, address and the counters you sell from."],
            ["Create your first booking", "A ticket, a session, a lane or a tour: priced, scheduled and ready to sell."],
            ["Connect payments", "Take cash, cards and bKash at the till and online."],
          ]),
          button("Open Counterfoil", d.appUrl),
          divider(),
          text("Questions? Reply to this e-mail. A real person reads every one."),
        ],
      };
    case "verifyEmail":
      return {
        subject: "{code} is your Counterfoil verification code",
        preheader: "Enter this code to confirm your e-mail address. It expires in 15 minutes.",
        blocks: [
          rule(),
          heading("Confirm your e-mail address"),
          text(`Enter this code in Counterfoil to confirm **${d.email}**.`),
          code(d.code, "Expires in 15 minutes"),
          text("Or confirm with one click:"),
          button("Confirm e-mail address", d.link),
          fallback(d.link),
          notYou("Didn't sign up for Counterfoil? You can ignore this e-mail; nothing happens without the code."),
        ],
      };
    case "signInCode":
      return {
        subject: "{code} is your Counterfoil sign-in code",
        preheader: "Someone is signing in to your account. Use this code to finish.",
        blocks: [
          rule(),
          heading("Your sign-in code"),
          text("Enter this code to finish signing in to Counterfoil."),
          code(d.code, "Expires in 10 minutes. Use it once."),
          facts([
            ["Account", d.email],
            ["Device", d.device],
            ["Near", d.location],
            ["When", d.when],
          ]),
          notYou("Not you? Don't share this code with anyone. Change your password now. Your account is safe while the code stays with you."),
        ],
      };
    case "resetPassword":
      return {
        subject: "Reset your Counterfoil password",
        preheader: "Use this link within an hour to choose a new password.",
        blocks: [
          rule(),
          heading("Reset your password"),
          text(`We got a request to reset the password for **${d.email}**. Choose a new one with the button below.`),
          button("Choose a new password", d.link),
          fallback(d.link),
          text("This link works once and expires in **1 hour**."),
          notYou("Didn't ask for this? Ignore this e-mail. Your password stays the same, and no one can change it without this link."),
        ],
      };
    case "passwordChanged":
      return {
        subject: "Your Counterfoil password was changed",
        preheader: "If this was you, there's nothing to do.",
        blocks: [
          rule(),
          heading("Your password was changed"),
          text(`The password for **${d.email}** was just changed. If this was you, there's nothing to do.`),
          facts([
            ["When", d.when],
            ["Device", d.device],
            ["Near", d.location],
          ]),
          notYou("Wasn't you? Reset your password straight away and sign out of every device from Settings → Security."),
          button("Secure my account", d.link),
        ],
      };
    case "emailChanged":
      return {
        subject: "Your Counterfoil e-mail address was changed",
        preheader: "Sign-in e-mails now go to {newEmail}.",
        blocks: [
          rule(),
          heading("Your e-mail address was changed"),
          text(`The e-mail address on your Counterfoil account was changed from **${d.email}** to **${d.newEmail}**. We're writing to the old address so you know.`),
          facts([
            ["When", d.when],
            ["Device", d.device],
          ]),
          notYou("Didn't make this change? Contact us within 7 days and we'll restore your old address and lock the account while we check."),
          button("This wasn't me", d.link),
        ],
      };
    case "newDevice":
      return {
        subject: "New sign-in to your Counterfoil account",
        preheader: "{device} near {location}. If this was you, there's nothing to do.",
        blocks: [
          rule(),
          heading("New sign-in to your account"),
          text(`Your account **${d.email}** was just used to sign in on a device we haven't seen before.`),
          facts([
            ["Device", d.device],
            ["Near", d.location],
            ["When", d.when],
          ]),
          text("If this was you, there's nothing to do."),
          notYou("Not you? Change your password and sign out of every device from Settings → Security."),
          button("Review sign-ins", d.link),
        ],
      };
    case "teamInvite":
      return {
        subject: "{inviter} invited you to {business} on Counterfoil",
        preheader: "Join as {role}. The invitation expires in 7 days.",
        blocks: [
          rule(),
          heading("Join {business} on Counterfoil"),
          text(`**${d.inviter}** has invited you to join the team at **${d.business}**.`),
          facts([
            ["Your role", d.role],
            ["Your login", d.email],
            ["Expires", "In 7 days"],
          ]),
          button("Accept invitation", d.link),
          fallback(d.link),
          text("You'll choose a password when you accept. If you weren't expecting this, you can ignore it; nothing happens unless you accept."),
        ],
      };
    case "posAccount":
      return {
        subject: "Your till login at {business}",
        preheader: "Sign in to the Counterfoil till with your name and PIN.",
        blocks: [
          rule(),
          heading("You're set up on the till"),
          text(`**${d.inviter}** has given you a till login at **${d.business}**. You'll sell, scan tickets and check guests in with Counterfoil Go.`),
          facts([
            ["Business", d.business],
            ["Counter", d.counter],
            ["Role", d.role],
          ]),
          steps([
            ["Set your 4-digit PIN", "Use the button below. Your PIN is yours alone; your manager never sees it."],
            ["Open the till", "On the counter's tablet, tap your name and enter your PIN."],
            ["Open your shift", "Count the cash in the drawer and you're ready to sell."],
          ]),
          button("Set my PIN", d.link),
          fallback(d.link),
          text("The link works once and expires in 48 hours. Ask your manager for a new one if it runs out."),
        ],
      };
    case "accessRemoved":
      return {
        subject: "Your access to {business} has ended",
        preheader: "You can no longer sign in to {business} on Counterfoil.",
        blocks: [
          rule(),
          heading("Your access to {business} has ended"),
          text(`**${d.inviter}** has removed **${d.email}** from **${d.business}** on Counterfoil. You can no longer sign in to its dashboard or till.`),
          text("Anything you did there (sales, check-ins, notes) stays in the business's records. Other Counterfoil businesses you belong to aren't affected."),
          notYou("Think this is a mistake? Speak to someone at the business; only they can give your access back."),
        ],
      };
  }
}

/** Sample values for the preview — plausible, and long enough to test the layout. */
export function sampleSystemData(business = "Lalbagh Heritage Attractions"): SystemEmailData {
  return {
    firstName: "Nadia",
    email: "nadia@lalbagh.example",
    business,
    inviter: "Kamrul Hasan",
    role: "Supervisor",
    code: "482913",
    counter: "Fort Main Gate",
    device: "Chrome on Windows",
    location: "Dhaka, Bangladesh",
    when: "Tue 1 Dec 2026, 10:42 AM",
    newEmail: "nadia.islam@lalbagh.example",
    link: `${PLATFORM_ORIGIN}/reset/sample-token`,
    appUrl: `${PLATFORM_ORIGIN}/dashboard`,
    tillUrl: `${PLATFORM_ORIGIN}/login`,
  };
}

/** One Counterfoil e-mail, rendered by the shared engine with our brand. */
export function renderSystemEmail(kind: SystemEmailKind, d: SystemEmailData, opts: { dark?: boolean } = {}): RenderedEmail {
  const data: EmailData = {
    business: "Counterfoil",
    logo: `${PLATFORM_ORIGIN}/logo-counterfoil.png`,
    address: "Ternary Solutions Ltd · Dhaka, Bangladesh",
    email: "support@counterfoil.app",
    website: "counterfoil.app",
    customerName: d.firstName,
    reference: "",
    date: "",
    items: [],
    tickets: [],
    lines: [],
    totals: [],
    total: "",
    links: { tickets: d.appUrl, manage: d.appUrl, review: d.appUrl, directions: d.appUrl },
  };
  const vars: Record<string, string> = {
    firstName: d.firstName,
    business: d.business,
    inviter: d.inviter,
    role: d.role,
    code: d.code,
    newEmail: d.newEmail,
    device: d.device,
    location: d.location,
  };
  const tpl = systemEmailTemplate(kind, d, !!opts.dark);
  // Placeholders the shared engine doesn't know (inviter, role…) are filled here.
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
  const filled: EmailTemplate = {
    subject: fill(tpl.subject),
    preheader: fill(tpl.preheader),
    blocks: tpl.blocks.map((b) => (b.type === "heading" || b.type === "text" ? { ...b, text: fill(b.text) } : b)),
  };
  const out = renderEmail(COUNTERFOIL_EMAIL_BRAND, filled, data, opts);
  // In dark mode our ink logo becomes the light artwork rather than sitting on a white tile.
  if (opts.dark) out.html = out.html.replace(`${PLATFORM_ORIGIN}/logo-counterfoil.png`, `${PLATFORM_ORIGIN}/logo-counterfoil-dark.png`).replace(/background:#ffffff;padding:8px 12px;/, "");
  return out;
}
