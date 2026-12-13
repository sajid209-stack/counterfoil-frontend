"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { Section, delay } from "../_components/ui";
import { CF } from "../_components/siteMap";
import "../_styles/demo.css";

/** A valid e-mail, or a phone with at least 8 digits. */
function validContact(raw: string) {
  const v = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
  return /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS = Array.from({ length: 14 }, (_, i) => {
  const mins = 10 * 60 + i * 30;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h > 12 ? h - 12 : h;
  return { key: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, label: `${h12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}` };
});

type Day = { key: string; wd: string; date: string };

/** Today's date in Dhaka as YYYY-MM-DD. Empty on the server. */
const dhakaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const subscribe = () => () => {};

/** The next five Sun-Thu days after `today`. */
function nextDays(today: string): Day[] {
  const [y, m, d] = today.split("-").map(Number);
  const out: Day[] = [];
  for (let i = 1; out.length < 5; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const dow = dt.getUTCDay();
    if (dow === 5 || dow === 6) continue;
    out.push({
      key: dt.toISOString().slice(0, 10),
      wd: WEEKDAYS[dow],
      date: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`,
    });
  }
  return out;
}

const ROWS = [
  ["30 minutes", "On a video call"],
  ["Bangla or English", "Whichever you prefer"],
  ["Your setup", "We build a demo with your own sessions"],
] as const;

export function Demo() {
  const id = useId();
  const today = useSyncExternalStore(subscribe, dhakaToday, () => "");
  const days = today ? nextDays(today) : null;

  const [dayKey, setDayKey] = useState("");
  const [slotKey, setSlotKey] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const day = days?.find((d) => d.key === dayKey);
  const slot = SLOTS.find((s) => s.key === slotKey);
  const ready = Boolean(day && slot);
  const errId = `${id}-err`;
  const noteId = `${id}-note`;

  const check = (v: string) => (v.trim() === "" ? "Enter your email or phone number." : validContact(v) ? "" : "Use an email like name@venue.com, or a phone number with at least 8 digits.");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!day || !slot) {
      const need = !day && !slot ? "a day and a time" : !day ? "a day" : "a time";
      setError(`Choose ${need} first.`);
      return;
    }
    const msg = check(value);
    setError(msg);
    if (msg) return;
    const url = `${CF}/contact?topic=demo&from=website&slot=${day.key}T${slot.key}&contact=${encodeURIComponent(value.trim())}`;
    window.open(url, "_blank", "noopener");
    setDone(true);
  };

  return (
    <Section id="demo">
      <div data-reveal className="cf-demo">
        <div className="cf-demo-copy">
          <p className="cf-eyebrow mb-5">Book a demo</p>
          <h2 className="cf-h2">See it on your venue.</h2>
          <p className="cf-lead mt-6">Thirty minutes on your own schedule, ticket types and check-in, with someone from our team.</p>
          <dl className="cf-demo-rows">
            {ROWS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="cf-demo-book">
          {done && day && slot ? (
            <div role="status" className="cf-demo-done">
              <div className="cf-stub">
                <div className="cf-stub-top">
                  <p className="cf-stub-kind">Demo</p>
                  <p className="cf-stub-day">
                    {day.wd} {day.date}
                  </p>
                  <p className="cf-stub-time">
                    {slot.label} <span>· 30 min</span>
                  </p>
                </div>
                <div className="cf-stub-bottom">
                  <div aria-hidden className="cf-stub-perf" />
                  <p>Thanks — we will confirm by e-mail or phone.</p>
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
            <form noValidate onSubmit={submit}>
              <fieldset className="cf-demo-set">
                <legend>Pick a day</legend>
                <div className="cf-demo-days">
                  {(days ?? Array.from({ length: 5 }, (_, i) => ({ key: `p${i}`, wd: "", date: "" }))).map((d) => (
                    <label key={d.key} className="cf-demo-chip" data-ph={days ? undefined : ""}>
                      <input type="radio" name={`${id}-day`} value={d.key} disabled={!days} checked={dayKey === d.key} onChange={() => { setDayKey(d.key); setError(""); }} />
                      <span>
                        <b>{d.wd || "\u00a0"}</b>
                        <small>{d.date || "\u00a0"}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="cf-demo-set">
                <legend>Pick a time</legend>
                <div className="cf-demo-slots">
                  {SLOTS.map((s) => (
                    <label key={s.key} className="cf-demo-slot">
                      <input type="radio" name={`${id}-slot`} value={s.key} checked={slotKey === s.key} onChange={() => { setSlotKey(s.key); setError(""); }} />
                      <span>{s.label}</span>
                    </label>
                  ))}
                </div>
                <p className="cf-demo-zone">Times in Dhaka (GMT+6)</p>
              </fieldset>

              <div className="cf-demo-set">
                <label htmlFor={`${id}-c`} className="cf-demo-label">
                  Email or phone number
                </label>
                <input
                  id={`${id}-c`}
                  name="contact"
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  value={value}
                  placeholder="name@venue.com or 01XXXXXXXXX"
                  aria-invalid={error && !error.startsWith("Choose") ? true : undefined}
                  aria-describedby={error ? `${errId} ${noteId}` : noteId}
                  className="cf-demo-input"
                  onChange={(e) => {
                    setValue(e.target.value);
                    if (error && !error.startsWith("Choose")) setError(check(e.target.value));
                  }}
                  onBlur={() => value && !error.startsWith("Choose") && setError(check(value))}
                />
                <p id={errId} role="alert" className="cf-demo-error" data-show={error ? "" : undefined}>
                  {error}
                </p>
              </div>

              <button type="submit" className="cf-btn cf-btn-primary cf-demo-submit" data-ready={ready ? "" : undefined} style={delay(0)}>
                {ready ? `Book ${day!.wd} ${day!.date} · ${slot!.label}` : "Book a demo"}
              </button>
              <p id={noteId} className="cf-demo-note">
                Booking opens the counterfoil.app contact page in a new tab with your time filled in.
              </p>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
