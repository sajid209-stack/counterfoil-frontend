"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Section, Arrow, LinkButton } from "../_components/ui";
import { Picker, type PickerOption } from "../_components/Picker";
import { CF } from "../_components/siteMap";
import "../_styles/demo.css";

/* Book a demo: one grouped field (day · time · contact) and a ticket stub.
   Demos run in New York hours; visitors elsewhere see the time in their own zone too. */

const HQ = "America/New_York";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 10:00 AM to 4:30 PM New York time, every half hour. */
const SLOTS = Array.from({ length: 14 }, (_, i) => {
  const mins = 10 * 60 + i * 30;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h > 12 ? h - 12 : h;
  return { h, m, key: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, label: `${h12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}` };
});

/** A valid e-mail, or a phone with at least 8 digits. */
function validContact(raw: string) {
  const v = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
  return /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
}

const ymd = (tz: string, d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Minutes `tz` is ahead of UTC at instant `ms`. */
function offsetMin(tz: string, ms: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - ms) / 60000;
}

/** The UTC instant of a New York wall-clock time. */
function hqInstant(dayKey: string, h: number, m: number) {
  const [y, mo, d] = dayKey.split("-").map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, m);
  let ms = wall - offsetMin(HQ, wall) * 60000;
  ms = wall - offsetMin(HQ, ms) * 60000;
  return ms;
}

type Day = { key: string; wd: string; date: string };

/** The next five weekdays (Mon–Fri) after `today`. */
function nextDays(today: string): Day[] {
  const [y, m, d] = today.split("-").map(Number);
  const out: Day[] = [];
  for (let i = 1; out.length < 5; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const dow = dt.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    out.push({ key: dt.toISOString().slice(0, 10), wd: WEEKDAYS[dow], date: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}` });
  }
  return out;
}

const noop = () => () => {};
const clientToday = () => ymd(HQ);
const clientZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || HQ;

const ROWS = [
  ["30 minutes", "On a video call"],
  ["Your setup", "We build the demo with your own sessions"],
  ["New York hours", "10 AM to 5 PM ET, shown in your time too"],
] as const;

const START = ["Free until you are ready", "Set up a venue in an afternoon", "Sells on any phone, tablet or desktop"] as const;

const CalIcon = (
  <svg aria-hidden viewBox="0 0 20 20" className="cf-pick-icon">
    <rect x="3" y="4.5" width="14" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M3 8.5h14M7 3v3M13 3v3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);
const ClockIcon = (
  <svg aria-hidden viewBox="0 0 20 20" className="cf-pick-icon">
    <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10 6.5V10l2.5 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** `closing`: the page's last section. Leads with the start-free call, then offers the demo. */
export function Demo({ closing = false }: { closing?: boolean } = {}) {
  const id = useId();
  const today = useSyncExternalStore(noop, clientToday, () => "");
  const zone = useSyncExternalStore(noop, clientZone, () => HQ);
  const days = today ? nextDays(today) : [];

  const [dayPick, setDayPick] = useState("");
  const [slotPick, setSlotPick] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // The earliest slot is chosen until the visitor picks another, so only the contact is required.
  const day = days.find((d) => d.key === dayPick) ?? days[0];
  const slot = SLOTS.find((s) => s.key === slotPick) ?? SLOTS[0];
  const at = day ? hqInstant(day.key, slot.h, slot.m) : 0;

  const away = Boolean(at) && offsetMin(zone, at) !== offsetMin(HQ, at);
  const local = away
    ? new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", hour: "numeric", minute: "2-digit" }).format(new Date(at))
    : "";
  const place = zone.split("/").pop()!.replace(/_/g, " ");

  const dayOptions: PickerOption[] = days.map((d, i) => ({ value: d.key, label: `${d.wd} ${d.date}`, hint: i === 0 ? "Next" : undefined }));
  const slotOptions: PickerOption[] = SLOTS.map((s) => ({
    value: s.key,
    label: s.label,
    group: s.h < 12 ? "Morning" : "Afternoon",
    hint:
      day && zone !== HQ && offsetMin(zone, hqInstant(day.key, s.h, s.m)) !== offsetMin(HQ, hqInstant(day.key, s.h, s.m))
        ? new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(new Date(hqInstant(day.key, s.h, s.m))) + " yours"
        : undefined,
  }));

  const errId = `${id}-err`;
  const noteId = `${id}-note`;
  const check = (v: string) => (v.trim() === "" ? "Enter your work email or phone number." : validContact(v) ? "" : "Use an email like name@venue.com, or a phone number with at least 8 digits.");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!day) return;
    const msg = check(value);
    setError(msg);
    if (msg) return;
    const url = `${CF}/contact?topic=demo&from=website&slot=${new Date(at).toISOString()}&contact=${encodeURIComponent(value.trim())}`;
    window.open(url, "_blank", "noopener");
    setDone(true);
  };

  return (
    <Section id="demo" className={closing ? "relative overflow-hidden" : undefined}>
      {closing ? <div aria-hidden className="cf-sunrise" /> : null}
      <div data-reveal data-closing={closing ? "" : undefined} className="cf-demo relative">
        <div className="cf-demo-copy">
          {closing ? (
            <>
              <p className="cf-eyebrow mb-5">Get started</p>
              <h2 className="cf-h2">
                Start selling with <span className="cf-shine">Counterfoil today.</span>
              </h2>
              <p className="cf-lead mt-6">Set up a venue in an afternoon. Free until you&apos;re ready.</p>
              <ul className="cf-start-list">
                {START.map((x) => (
                  <li key={x}>
                    <Check aria-hidden size={16} strokeWidth={2} />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <LinkButton href="/sign-up">Start free</LinkButton>
              </div>
            </>
          ) : (
            <>
              <p className="cf-eyebrow mb-5">Book a demo</p>
              <h2 className="cf-h2">See it on your venue.</h2>
              <p className="cf-lead mt-6">Thirty minutes on your own schedule, ticket types and check-in, with someone from our team.</p>
            </>
          )}
          {closing ? null : (
          <dl className="cf-demo-rows">
            {ROWS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
          )}
        </div>

        <div className="cf-demo-book">
          {closing ? (
            <div className="cf-demo-head">
              <p className="cf-eyebrow mb-3">Or book a demo</p>
              <p className="cf-demo-title">Thirty minutes on your own setup.</p>
            </div>
          ) : null}
          {done && day ? (
            <div role="status" className="cf-demo-done">
              <div className="cf-stub">
                <div className="cf-stub-top">
                  <p className="cf-stub-kind">Demo</p>
                  <p className="cf-stub-day">
                    {day.wd} {day.date}
                  </p>
                  <p className="cf-stub-time">
                    {slot.label} ET <span>· 30 min</span>
                  </p>
                  {away ? <p className="cf-stub-local">{local} in {place}</p> : null}
                </div>
                <div className="cf-stub-bottom">
                  <div aria-hidden className="cf-stub-perf" />
                  <p>Thanks. We will confirm by email or phone.</p>
                </div>
              </div>
              <button
                type="button"
                className="cf-demo-link"
                onClick={() => {
                  setDone(false);
                  setError("");
                }}
              >
                Change time
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="cf-demo-form">
              <p className="cf-demo-ask">Pick a time that suits you.</p>
              <div className="cf-demo-field" data-busy={days.length ? undefined : ""}>
                <div className="cf-demo-when">
                  <Picker label="Day" icon={CalIcon} value={day?.key ?? ""} options={dayOptions} placeholder="Loading days" onChange={(v) => setDayPick(v)} />
                  <Picker label="Time" icon={ClockIcon} value={slot.key} options={slotOptions} suffix="ET" onChange={(v) => setSlotPick(v)} />
                </div>
                <div className="cf-demo-contact">
                  <label htmlFor={`${id}-c`} className="cf-pick-label">
                    Work email or phone
                  </label>
                  <input
                    id={`${id}-c`}
                    name="contact"
                    type="text"
                    inputMode="email"
                    autoComplete="email"
                    value={value}
                    placeholder="name@venue.com"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${errId} ${noteId}` : noteId}
                    className="cf-demo-input"
                    onChange={(e) => {
                      setValue(e.target.value);
                      if (error) setError(check(e.target.value));
                    }}
                    onBlur={() => value && setError(check(value))}
                  />
                </div>
              </div>

              <p className="cf-demo-local" aria-live="polite">
                {away ? (
                  <>
                    That is <b>{local}</b> in {place}.
                  </>
                ) : (
                  "Times are New York time (ET)."
                )}
              </p>

              <p id={errId} role="alert" className="cf-demo-error" data-show={error ? "" : undefined}>
                {error}
              </p>

              <button type="submit" className="cf-btn cf-btn-primary cf-demo-submit" disabled={!day}>
                {day ? (
                  <>
                    Book {day.wd} {day.date}, {slot.label}
                    <Arrow />
                  </>
                ) : (
                  "Book a demo"
                )}
              </button>
              <p id={noteId} className="cf-demo-note">
                Opens the counterfoil.app contact page in a new tab with your time filled in.
              </p>
            </form>
          )}
          {closing ? (
            <dl className="cf-demo-rows cf-demo-rows-tight">
              {ROWS.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </Section>
  );
}
