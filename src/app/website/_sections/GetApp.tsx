"use client";

import { useId, useState, type FormEvent } from "react";
import { Section, delay } from "../_components/ui";
import { Clip, Phone } from "../_components/media";
import { ScrollVar } from "../_components/motion";
import { STORE } from "../_components/siteMap";
import "../_styles/getapp.css";

/** A valid e-mail, or a phone with at least 8 digits. */
export function validContact(raw: string) {
  const v = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
  return /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
}

function AppleMark() {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

function PlayMark() {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 24 24">
      <path d="M3.6 1.8 13.4 11.6 3.6 21.4C3.2 21.2 3 20.8 3 20.3V2.9c0-.5.2-.9.6-1.1Z" fill="#00a0ff" />
      <path d="M3.6 1.8c.3-.2.6-.2.9 0l11.7 7-2.8 2.8Z" fill="#32d27a" />
      <path d="m3.6 21.4 9.8-9.8 2.8 2.8-11.7 6.9c-.3.2-.6.2-.9.1Z" fill="#ff3a44" />
      <path d="m16.2 8.8 4 2.3c.7.4.7 1.4 0 1.8l-4 2.3-2.8-2.8Z" fill="#ffd400" />
    </svg>
  );
}

function Badge({ href, label, small, big, mark }: { href: string; label: string; small: string; big: string; mark: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label={label} className="cf-ga-badge">
      {mark}
      <span>
        <small>{small}</small>
        <b>{big}</b>
      </span>
    </a>
  );
}

export function GetApp() {
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const errId = `${id}-err`;
  const noteId = `${id}-note`;

  const check = (v: string) => (v.trim() === "" ? "Enter your email or phone number." : validContact(v) ? "" : "Use an email like name@venue.com, or a phone number with at least 8 digits.");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const msg = check(value);
    setError(msg);
    if (msg) return;
    window.open(STORE.demoUrl(value.trim()), "_blank", "noopener");
    setDone(true);
  };

  return (
    <Section id="get-app" className="!py-16 md:!py-28">
      <div className="cf-ga-grid">
        <div data-reveal className="cf-ga-panel cf-ga-app">
          <div aria-hidden className="cf-horizon" style={{ width: 520, height: 360, bottom: -60, opacity: 0.7 }} />
          <div className="cf-ga-copy">
            <p className="cf-eyebrow mb-4">Counterfoil Go</p>
            <h2 className="cf-ga-title">Run the floor from your pocket.</h2>
            <p className="cf-ga-text">Counterfoil Go is for your staff: check guests in, take payment, edit a booking, pull a manifest. It is free with every plan.</p>
            <div className="cf-ga-badges">
              <Badge href={STORE.appStore} label="Download Counterfoil Go on the App Store" small="Download on the" big="App Store" mark={<AppleMark />} />
              <Badge href={STORE.googlePlay} label="Get Counterfoil Go on Google Play" small="Get it on" big="Google Play" mark={<PlayMark />} />
            </div>
          </div>
          <ScrollVar className="cf-ga-rise">
            <div className="cf-ga-phone">
              <Phone className="w-[270px]">
                <Clip name="go-schedule" label="The Counterfoil Go schedule: today's sessions and who is booked in" />
              </Phone>
            </div>
          </ScrollVar>
        </div>

        <div id="demo" data-reveal style={delay(120)} className="cf-ga-panel cf-ga-demo">
          <h2 className="cf-ga-title">See it on your venue.</h2>
          <p className="cf-ga-text">A 30-minute walkthrough on your real schedule, ticket types and check-in flow.</p>
          {done ? (
            <div role="status" className="cf-ga-thanks">
              <svg aria-hidden width="28" height="28" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="10" stroke="rgb(255 138 76 / 0.45)" />
                <path d="M6.5 11.3l3 3 6-6.6" stroke="var(--cf-accent-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p>Thanks — we&apos;ll be in touch.</p>
              <button
                type="button"
                className="cf-ga-link"
                onClick={() => {
                  setDone(false);
                  setValue("");
                }}
              >
                Use a different email or number
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="cf-ga-form">
              <label htmlFor={`${id}-c`} className="cf-ga-label">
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
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${errId} ${noteId}` : noteId}
                className="cf-ga-input"
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(check(e.target.value));
                }}
                onBlur={() => value && setError(check(value))}
              />
              <p id={errId} role="alert" className="cf-ga-error" data-show={error ? "" : undefined}>
                {error}
              </p>
              <button type="submit" className="cf-ga-submit">
                Request a demo
              </button>
              <p id={noteId} className="cf-ga-note">
                We use this only to arrange your demo. Submitting opens the counterfoil.app contact page in a new tab with your details filled in.
              </p>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
