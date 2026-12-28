"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { Container, delay } from "../_components/ui";
import { useSay } from "../_market/client";
import { HQ, SLOTS, demoLink, hqInstant, nextDays, offsetMin, validContact, ymd } from "./demoTime";

/* The contact page's way to book: the coming week laid out as a sheet of times, in the visitor's own clock. */

const noop = () => () => {};

export function BookTime() {
  const say = useSay(), id = useId();
  const today = useSyncExternalStore(noop, () => ymd(HQ), () => "");
  const zone = useSyncExternalStore(noop, () => Intl.DateTimeFormat().resolvedOptions().timeZone || HQ, () => HQ);
  const days = today ? nextDays(today) : [];
  const [pick, setPick] = useState<number | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const read = (at: number, how: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: zone, ...how }).format(new Date(at));
  const place = zone.split("/").pop()!.replace(/_/g, " "), away = days[0] && offsetMin(zone, hqInstant(days[0].key, 10, 0)) !== offsetMin(HQ, hqInstant(days[0].key, 10, 0));
  const check = (v: string) => (!v.trim() ? "Enter your work email or phone number." : validContact(v) ? "" : "Use an email like name@venue.com, or a phone number with at least 8 digits.");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const msg = pick === null ? "Pick a time first." : check(value);
    setError(msg);
    if (msg || pick === null) return;
    window.open(demoLink(pick, value), "_blank", "noopener");
    setSent(true);
  };

  return (
    <section id="book" aria-label="Book a demo" className="cf-in-part cf-book">
      <Container>
        <div className="cf-in-say">
          <h2 data-reveal className="cf-h2">Thirty minutes, on your own venue.</h2>
          <p data-reveal style={delay(80)} className="cf-lead">Pick a time for a video call. {away ? `Times are shown for ${place}; our team is in New York.` : "Times are New York time."}</p>
        </div>
        <form noValidate onSubmit={submit} data-reveal>
          <div className="cf-book-week" role="radiogroup" aria-label="Times" data-busy={days.length ? undefined : ""}>
            {(days.length ? days : Array.from({ length: 5 }, (_, i) => ({ key: String(i), wd: "", date: "" }))).map((d) => (
              <div key={d.key}>
                <p>
                  <b>{d.wd || " "}</b> {say(d.date)}
                </p>
                {SLOTS.filter((_, i) => i % 2 === 0).map((s) => {
                  const at = days.length ? hqInstant(d.key, s.h, s.m) : 0;
                  return (
                    <button key={s.key} type="button" role="radio" aria-checked={pick !== null && pick === at} disabled={!days.length} aria-label={at ? read(at, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }) : undefined} onClick={() => { setPick(at); setSent(false); setError(""); }}>
                      {at ? read(at, { hour: "numeric", minute: "2-digit" }) : s.label}
                      {at > 0 && read(at, { weekday: "short" }) !== d.wd && <small>{read(at, { weekday: "short" })}</small>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="cf-book-end">
            <p aria-live="polite">
              {sent ? "Thanks. We opened the counterfoil.app contact page in a new tab with your time filled in." : pick === null ? "No time picked yet." : read(pick, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}
            </p>
            <div className="cf-in-form">
              <label htmlFor={id}>Work email or phone</label>
              <div>
                <input id={id} name="contact" type="text" inputMode="email" autoComplete="email" placeholder="name@venue.com" value={value} aria-invalid={error ? true : undefined} aria-describedby={`${id}-e`} onChange={(e) => { setValue(e.target.value); if (error) setError(check(e.target.value)); }} />
                <button type="submit" className="cf-btn cf-btn-primary">Book it</button>
              </div>
              <p id={`${id}-e`} role="alert">{error}</p>
              <p className="cf-v2-hero-note">This opens the counterfoil.app contact page in a new tab.</p>
            </div>
          </div>
        </form>
      </Container>
    </section>
  );
}
