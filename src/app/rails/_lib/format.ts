import { formatMoney, formatMoneyCompact, formatPriceShort } from "@/lib/format";
import { RAILS_NOW, type Minor } from "./data";

/**
 * Rails sells in taka: the marketplace and its venues are in Bangladesh.
 * Whole taka drop the ".00" (৳62,100); paisa show only when there are some
 * (৳1,412.50). A column of ".00" is ink that says nothing.
 */
export const money = (minor: Minor) =>
  minor % 100 === 0 ? `${minor < 0 ? "−" : ""}${formatPriceShort(Math.abs(minor), "BDT")}` : formatMoney(minor, "BDT");
/** Always two decimals, for the one place an accounting statement wants them. */
export const moneyExact = (minor: Minor) => formatMoney(minor, "BDT");
export const moneyShort = (minor: Minor) => formatMoneyCompact(minor, "BDT");

/** 1000 → "10%", 1250 → "12.5%". */
export const pct = (bps: number) => `${Number((bps / 100).toFixed(2))}%`;

const TZ = "Asia/Dhaka";
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: TZ });
const timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ });
const secFmt = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true, timeZone: TZ });

/** "22 Dec 2026". Accepts an ISO instant or a plain YYYY-MM-DD day. */
export const date = (v: string) => dateFmt.format(new Date(v.length === 10 ? `${v}T12:00:00+06:00` : v));
/** "22 Dec". */
export const day = (v: string) => dayFmt.format(new Date(v.length === 10 ? `${v}T12:00:00+06:00` : v));
/** "4:35 pm". */
export const time = (v: string) => timeFmt.format(new Date(v));
/** "4:35:14 pm", for the call log. */
export const timeSec = (v: string) => secFmt.format(new Date(v));
/** "22 Dec, 4:35 pm". */
export const when = (v: string) => `${day(v)}, ${time(v)}`;

/** "12 min ago", against the panel's fixed clock so server and browser agree. */
export function ago(v: string): string {
  const s = Math.max(0, Math.round((RAILS_NOW - Date.parse(v)) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

/** "90 min" / "1 hr" / "1 hr 30 min". */
export function minutes(n: number): string {
  const h = Math.floor(n / 60);
  const m = n % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}
