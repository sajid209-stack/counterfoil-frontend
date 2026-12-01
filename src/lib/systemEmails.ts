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
  | "finishSetup"
  | "signInCode"
  | "resetPassword"
  | "passwordChanged"
  | "emailChanged"
  | "newDevice"
  | "twoStepChanged"
  | "teamInvite"
  | "inviteAccepted"
  | "posAccount"
  | "pinReset"
  | "roleChanged"
  | "accessRemoved"
  | "dailySummary"
  | "soldOut"
  | "cashVariance"
  | "deviceOffline"
  | "largeRefund"
  | "trialEnding"
  | "paymentReceipt"
  | "paymentFailed";

export type SystemEmailGroup = "account" | "security" | "team" | "alerts" | "billing";
export const SYSTEM_EMAIL_GROUPS: { key: SystemEmailGroup; kinds: SystemEmailKind[] }[] = [
  { key: "account", kinds: ["welcome", "verifyEmail", "finishSetup"] },
  { key: "security", kinds: ["signInCode", "resetPassword", "passwordChanged", "emailChanged", "newDevice", "twoStepChanged"] },
  { key: "team", kinds: ["teamInvite", "inviteAccepted", "posAccount", "pinReset", "roleChanged", "accessRemoved"] },
  { key: "alerts", kinds: ["dailySummary", "soldOut", "cashVariance", "deviceOffline", "largeRefund"] },
  { key: "billing", kinds: ["trialEnding", "paymentReceipt", "paymentFailed"] },
];

export const SYSTEM_GROUP_LABEL: Record<SystemEmailGroup, { name: string; about: string }> = {
  account: { name: "Account", about: "Getting a business onto Counterfoil." },
  security: { name: "Security", about: "Codes, resets and anything that touches a login." },
  team: { name: "Team", about: "People joining, changing and leaving a business." },
  alerts: { name: "Operations alerts", about: "What staff opt into under Settings → Notifications." },
  billing: { name: "Billing", about: "The Counterfoil subscription itself." },
};

/** Each e-mail's name, who receives it, and whether it is security-critical
 *  (those can never be switched off and never carry marketing). */
export const SYSTEM_EMAIL_META: Record<SystemEmailKind, { name: string; to: string; critical?: boolean }> = {
  welcome: { name: "Welcome", to: "The person who created the business" },
  verifyEmail: { name: "Verify e-mail address", to: "Anyone confirming an address", critical: true },
  finishSetup: { name: "Finish setting up", to: "An owner who hasn't taken a first sale" },
  signInCode: { name: "Sign-in code", to: "The person signing in", critical: true },
  resetPassword: { name: "Reset password", to: "The person who asked", critical: true },
  passwordChanged: { name: "Password changed", to: "The account owner", critical: true },
  emailChanged: { name: "E-mail address changed", to: "The OLD address", critical: true },
  newDevice: { name: "New sign-in alert", to: "The account owner", critical: true },
  twoStepChanged: { name: "Two-step verification changed", to: "The account owner", critical: true },
  teamInvite: { name: "Team invitation", to: "The person invited" },
  inviteAccepted: { name: "Invitation accepted", to: "The manager who invited them" },
  posAccount: { name: "Till login", to: "The staff member", critical: true },
  pinReset: { name: "Till PIN reset", to: "The staff member", critical: true },
  roleChanged: { name: "Role changed", to: "The team member" },
  accessRemoved: { name: "Access removed", to: "The person removed", critical: true },
  dailySummary: { name: "Daily summary", to: "Roles chosen in Notifications" },
  soldOut: { name: "Session sold out", to: "Roles chosen in Notifications" },
  cashVariance: { name: "Cash variance at close", to: "Roles chosen in Notifications" },
  deviceOffline: { name: "Device offline", to: "Roles chosen in Notifications" },
  largeRefund: { name: "Large refund", to: "Roles chosen in Notifications" },
  trialEnding: { name: "Trial ending", to: "The account owner" },
  paymentReceipt: { name: "Payment receipt", to: "The billing contact" },
  paymentFailed: { name: "Payment failed", to: "The billing contact" },
};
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
  finishSetup: "Three days after sign-up, if the business hasn't taken its first sale",
  twoStepChanged: "Right after two-step verification is turned on or off",
  inviteAccepted: "When someone accepts a team invitation",
  pinReset: "When a manager resets someone's till PIN",
  roleChanged: "When a manager changes someone's role",
  dailySummary: "Every evening after the last session, to the roles chosen in Notifications",
  soldOut: "When a session sells its last place",
  cashVariance: "When a shift closes with the drawer over or short",
  deviceOffline: "When a till or scanner hasn't been seen for 30 minutes in opening hours",
  largeRefund: "When a refund goes over the amount set in Notifications",
  trialEnding: "Three days before the free trial ends",
  paymentReceipt: "Each time the Counterfoil subscription is paid",
  paymentFailed: "When the subscription payment doesn't go through",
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

/** Up to four figures as tiles, two to a row — the daily summary's headline. */
const stats = (items: [string, string, string?][]) => {
  const cell = ([label, value, note]: [string, string, string?]) =>
    `<td valign="top" width="48%" class="cf-tint" style="background:${C.tint};border-radius:10px;padding:14px 16px">` +
    `<div class="cf-muted" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:18px;color:${C.muted}">${esc(label)}</div>` +
    `<div class="cf-text" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:22px;line-height:30px;font-weight:700;color:${C.ink}">${esc(value)}</div>` +
    (note ? `<div class="cf-muted" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:18px;color:${C.muted}">${esc(note)}</div>` : "") +
    `</td>`;
  let rows = "";
  for (let i = 0; i < items.length; i += 2) {
    rows += `<tr>${cell(items[i])}<td width="4%" style="font-size:0;line-height:0">&nbsp;</td>${items[i + 1] ? cell(items[i + 1]) : `<td width="48%">&nbsp;</td>`}</tr>`;
    if (i + 2 < items.length) rows += `<tr><td colspan="3" height="12" style="font-size:0;line-height:12px">&nbsp;</td></tr>`;
  }
  return html(`<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px;border-collapse:separate">${rows}</table>`);
};

/** The one-line state of an alert, before any explanation: what happened, how bad. */
const banner = (tone: "warn" | "bad" | "good", t: string) => {
  const colour = tone === "bad" ? "#C2261C" : tone === "warn" ? "#B45309" : "#15803D";
  return html(
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px"><tr>` +
      `<td class="cf-tint cf-text" style="background:${C.tint};border-left:4px solid ${colour};border-radius:6px;padding:12px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:22px;font-weight:700;color:${C.ink}">${esc(t)}</td>` +
      `</tr></table>`,
  );
};

/** An invoice: lines, then the total, right-aligned figures. */
const invoice = (lines: [string, string][], total: [string, string]) =>
  html(
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px">` +
      lines
        .map(
          ([k, v]) =>
            `<tr><td class="cf-muted" style="padding:7px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:20px;color:${C.muted}">${esc(k)}</td>` +
            `<td align="right" class="cf-muted" style="padding:7px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:20px;color:${C.muted};white-space:nowrap">${esc(v)}</td></tr>`,
        )
        .join("") +
      `<tr><td class="cf-text" style="padding:10px 0 0;border-top:1px solid ${C.line};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:16px;line-height:22px;font-weight:700;color:${C.ink}">${esc(total[0])}</td>` +
      `<td align="right" class="cf-text" style="padding:10px 0 0;border-top:1px solid ${C.line};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:16px;line-height:22px;font-weight:700;color:${C.ink};white-space:nowrap">${esc(total[1])}</td></tr>` +
      `</table>`,
  );

/* ── The e-mails ─────────────────────────────────────────────────────────── */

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
  newRole: string;
  memberName: string;
  session: string;
  plan: string;
  amount: string;
  invoiceNo: string;
  card: string;
  dueDate: string;
  shiftLabel: string;
  expected: string;
  counted: string;
  variance: string;
  deviceName: string;
  lastSeen: string;
  refundOrder: string;
  refundBy: string;
  summary: { day: string; sales: string; orders: string; guests: string; checkedIn: string; top: string; cash: string };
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

    /* ── account ── */
    case "finishSetup":
      return {
        subject: "You're two steps from your first sale, {firstName}",
        preheader: "Pick up where you left off: it takes about ten minutes.",
        blocks: [
          rule(),
          heading("Let's get your first sale in"),
          text(`**${d.business}** is set up on Counterfoil, but nothing's been sold yet. Most venues finish in about ten minutes:`),
          steps([
            ["Venue and counters added", "Done. Nice work."],
            ["Create a booking to sell", "A ticket, a session or a lane, with its price and times."],
            ["Open the till and sell one", "Even a test sale shows you the whole flow, from payment to ticket."],
          ]),
          button("Continue setting up", d.appUrl),
          text("Stuck on something? Reply and we'll walk you through it."),
        ],
      };

    /* ── security ── */
    case "twoStepChanged":
      return {
        subject: "Two-step verification was turned on",
        preheader: "From now on, signing in needs a code as well as your password.",
        blocks: [
          rule(),
          heading("Two-step verification is on"),
          text(`Signing in to **${d.email}** now needs a code from your phone as well as your password. Keep your backup codes somewhere safe: they're the way back in if you lose your phone.`),
          facts([
            ["When", d.when],
            ["Device", d.device],
          ]),
          notYou("Didn't turn this on? Reset your password straight away; someone else may have it."),
          button("Review security settings", d.link),
        ],
      };

    /* ── team ── */
    case "inviteAccepted":
      return {
        subject: "{memberName} joined {business}",
        preheader: "They accepted your invitation and can sign in now.",
        blocks: [
          rule(),
          heading("{memberName} has joined your team"),
          text(`**${d.memberName}** accepted your invitation to **${d.business}** and can now sign in.`),
          facts([
            ["Role", d.role],
            ["Login", d.newEmail],
            ["Joined", d.when],
          ]),
          button("View team", d.appUrl),
          text("You can change what they can do any time from Settings → Team."),
        ],
      };
    case "pinReset":
      return {
        subject: "Your till PIN at {business} was reset",
        preheader: "Set a new 4-digit PIN before your next shift.",
        blocks: [
          rule(),
          heading("Set a new till PIN"),
          text(`**${d.inviter}** reset your till PIN at **${d.business}**. Your old PIN no longer works, so choose a new one before your next shift.`),
          button("Set my new PIN", d.link),
          fallback(d.link),
          text("The link works once and expires in 48 hours."),
          notYou("Didn't expect this? Tell your manager. No one at Counterfoil or the business will ever ask you for your PIN."),
        ],
      };
    case "roleChanged":
      return {
        subject: "Your role at {business} is now {newRole}",
        preheader: "What you can do in Counterfoil has changed.",
        blocks: [
          rule(),
          heading("Your role has changed"),
          text(`**${d.inviter}** changed your role at **${d.business}**.`),
          facts([
            ["Was", d.role],
            ["Now", d.newRole],
            ["From", d.when],
          ]),
          text("Some screens and actions may appear or disappear the next time you sign in. Questions about it are best asked at the business."),
          button("Open Counterfoil", d.appUrl),
        ],
      };

    /* ── operations alerts ── */
    case "dailySummary":
      return {
        subject: "{business} today: {sales} from {orders} orders",
        preheader: "Your day at a glance: sales, guests, check-ins and the till.",
        blocks: [
          rule(),
          heading("Today at {business}"),
          text(`Here's how ${d.summary.day} went.`),
          stats([
            ["Sales", d.summary.sales, "after refunds"],
            ["Orders", d.summary.orders],
            ["Guests booked", d.summary.guests],
            ["Checked in", d.summary.checkedIn],
          ]),
          facts([
            ["Best seller", d.summary.top],
            ["Cash in drawers", d.summary.cash],
          ]),
          button("Open today's report", d.appUrl),
          text("You get this because your role is chosen for the daily summary in Settings → Notifications."),
        ],
      };
    case "soldOut":
      return {
        subject: "Sold out: {session}",
        preheader: "The last place has gone. Nothing more can be sold for it.",
        blocks: [
          rule(),
          banner("good", `Sold out: ${d.session}`),
          text("The last place has just been sold. The counter, your storefront and every marketplace now show it as full."),
          text("If you can add capacity, do it from the calendar. If it takes a waitlist, people can join it from your storefront."),
          button("Open in Calendar", d.appUrl),
        ],
      };
    case "cashVariance":
      return {
        subject: "Cash {variance} at close · {counter}",
        preheader: "{shiftLabel}: the drawer didn't match the till.",
        blocks: [
          rule(),
          banner("warn", `The drawer was ${d.variance} at close`),
          text(`The shift at **${d.counter}** closed with a difference between the cash expected and the cash counted.`),
          facts([
            ["Shift", d.shiftLabel],
            ["Expected", d.expected],
            ["Counted", d.counted],
            ["Difference", d.variance],
          ]),
          button("Review the shift", d.appUrl),
          text("Small differences are usually change given wrongly. Check the shift's cash sales and refunds first."),
        ],
      };
    case "deviceOffline":
      return {
        subject: "{deviceName} is offline",
        preheader: "Not seen since {lastSeen}. Sales on it may be waiting to sync.",
        blocks: [
          rule(),
          banner("bad", `${d.deviceName} has gone offline`),
          text(`It hasn't been in touch since **${d.lastSeen}**, during opening hours. Anything sold on it since then is waiting to sync.`),
          steps([
            ["Check the Wi-Fi", "Most devices drop off because the network did."],
            ["Reopen Counterfoil Go", "Close and reopen the app; it syncs as soon as it's back."],
            ["Use another till", "Sales keep working on any other device at the counter."],
          ]),
          button("See devices", d.appUrl),
        ],
      };
    case "largeRefund":
      return {
        subject: "Refund of {amount} on {refundOrder}",
        preheader: "Over the limit you set in Notifications.",
        blocks: [
          rule(),
          banner("warn", `${d.amount} refunded on ${d.refundOrder}`),
          text("A refund went over the amount you asked to hear about."),
          facts([
            ["Order", d.refundOrder],
            ["Amount", d.amount],
            ["By", d.refundBy],
            ["When", d.when],
          ]),
          button("Open the order", d.appUrl),
        ],
      };

    /* ── billing ── */
    case "trialEnding":
      return {
        subject: "Your Counterfoil trial ends on {dueDate}",
        preheader: "Choose a plan to keep selling without a break.",
        blocks: [
          rule(),
          heading("Your trial ends in 3 days"),
          text(`The free trial for **${d.business}** ends on **${d.dueDate}**. Choose a plan before then and nothing changes: your bookings, team and history all stay.`),
          facts([
            ["Plan", d.plan],
            ["Price", `${d.amount} a month`],
            ["Trial ends", d.dueDate],
          ]),
          button("Choose a plan", d.appUrl),
          text("If you don't, the till and storefront pause after the trial. Your data is kept for 60 days."),
        ],
      };
    case "paymentReceipt":
      return {
        subject: "Receipt for {amount} · Counterfoil {plan}",
        preheader: "Thank you. Your subscription is paid to {dueDate}.",
        blocks: [
          rule(),
          heading("Payment received, thank you"),
          text(`We've charged **${d.card}** for your Counterfoil subscription. Nothing to do; this is your receipt.`),
          invoice(
            [
              [`Counterfoil ${d.plan} · monthly`, d.amount],
              ["VAT", "Included"],
            ],
            ["Paid", d.amount],
          ),
          facts([
            ["Invoice", d.invoiceNo],
            ["Business", d.business],
            ["Next payment", d.dueDate],
          ]),
          button("Download invoice", d.link),
        ],
      };
    case "paymentFailed":
      return {
        subject: "Payment failed: update your card to keep Counterfoil running",
        preheader: "We couldn't charge {card}. We'll try again in 3 days.",
        blocks: [
          rule(),
          banner("bad", `We couldn't charge ${d.card}`),
          text(`The payment of **${d.amount}** for **${d.business}** didn't go through. This usually means the card expired or the bank declined it.`),
          button("Update payment method", d.link),
          text(`We'll try again in 3 days. If it still fails by **${d.dueDate}**, the till and storefront pause until it's paid. Your data stays safe.`),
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
    newRole: "Manager",
    memberName: "Farhana Yasmin",
    session: "Planetarium Show · Sat 12 Dec, 2:00 PM",
    plan: "Growth",
    amount: "৳4,500.00",
    invoiceNo: "INV-2026-01274",
    card: "Visa ending 4242",
    dueDate: "Fri 1 Jan 2027",
    shiftLabel: "Tue 1 Dec · 9:00 AM – 6:00 PM · Nadia Islam",
    expected: "৳18,450.00",
    counted: "৳18,050.00",
    variance: "৳400.00 short",
    deviceName: "Fort Main Gate · Till 2",
    lastSeen: "10:42 AM today",
    refundOrder: "CF-2026-001124",
    refundBy: "Shila Akter",
    summary: { day: "Tuesday 1 December", sales: "৳41,733.50", orders: "38", guests: "112", checkedIn: "97 of 112", top: "General Admission · 54 sold", cash: "৳18,050.00" },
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
    memberName: d.memberName,
    newRole: d.newRole,
    session: d.session,
    amount: d.amount,
    plan: d.plan,
    card: d.card,
    dueDate: d.dueDate,
    counter: d.counter,
    variance: d.variance,
    shiftLabel: d.shiftLabel,
    deviceName: d.deviceName,
    lastSeen: d.lastSeen,
    refundOrder: d.refundOrder,
    sales: d.summary.sales,
    orders: d.summary.orders,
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
