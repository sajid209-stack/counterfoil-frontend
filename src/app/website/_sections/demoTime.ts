import { CF } from "../_components/siteMap";

/* Demos run in New York hours. The home page and the contact page ask for a time in different ways and share this. */

export const HQ = "America/New_York";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 10:00 AM to 4:30 PM New York time, every half hour. */
export const SLOTS = Array.from({ length: 14 }, (_, i) => {
  const mins = 10 * 60 + i * 30;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h > 12 ? h - 12 : h;
  return { h, m, key: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, label: `${h12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}` };
});

/** A valid e-mail, or a phone with at least 8 digits. */
export function validContact(raw: string) {
  const v = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
  return /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
}

export const ymd = (tz: string, d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Minutes `tz` is ahead of UTC at instant `ms`. */
export function offsetMin(tz: string, ms: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - ms) / 60000;
}

/** The UTC instant of a New York wall-clock time. */
export function hqInstant(dayKey: string, h: number, m: number) {
  const [y, mo, d] = dayKey.split("-").map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, m);
  let ms = wall - offsetMin(HQ, wall) * 60000;
  ms = wall - offsetMin(HQ, ms) * 60000;
  return ms;
}

export type Day = { key: string; wd: string; date: string };

/** The next five weekdays (Mon–Fri) after `today`. */
export function nextDays(today: string, count = 5): Day[] {
  const [y, m, d] = today.split("-").map(Number);
  const out: Day[] = [];
  for (let i = 1; out.length < count; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const dow = dt.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    out.push({ key: dt.toISOString().slice(0, 10), wd: WEEKDAYS[dow], date: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}` });
  }
  return out;
}

/** Where a booked time goes: the company's contact page, in a new tab, with the time filled in. */
export const demoLink = (at: number, contact: string) => `${CF}/contact?topic=demo&from=website&slot=${new Date(at).toISOString()}&contact=${encodeURIComponent(contact.trim())}`;
