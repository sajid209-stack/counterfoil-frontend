"use client";

import { useId, useState, type FormEvent } from "react";
import { CF } from "../_components/siteMap";
import "../_styles/company.css";

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Newsletter sign-up. Like the demo widget there is no form backend: it opens the company contact page with the address filled in. */
export function Subscribe() {
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const check = (v: string) => (v.trim() === "" ? "Enter your email address." : validEmail(v) ? "" : "Use an email like name@venue.com.");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const msg = check(value);
    setError(msg);
    if (msg) return;
    window.open(`${CF}/contact?topic=newsletter&from=website&contact=${encodeURIComponent(value.trim())}`, "_blank", "noopener");
    setDone(true);
  };

  if (done)
    return (
      <p role="status" className="cf-co-ok">
        Thanks. We opened the counterfoil.app contact page in a new tab with your address filled in.{" "}
        <button type="button" className="cf-co-dl" onClick={() => setDone(false)}>
          Use another address
        </button>
      </p>
    );

  return (
    <form noValidate onSubmit={submit} className="cf-co-form">
      <label htmlFor={`${id}-e`} className="cf-co-label">
        Email address
      </label>
      <div className="cf-co-field">
        <input
          id={`${id}-e`}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={value}
          placeholder="name@venue.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-err ${id}-note`}
          className="cf-co-input"
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(check(e.target.value));
          }}
        />
        <button type="submit" className="cf-btn cf-btn-primary">
          Get them in your inbox
        </button>
      </div>
      <p id={`${id}-err`} role="alert" className="cf-co-err">
        {error}
      </p>
      <p id={`${id}-note`} className="cf-caption mt-1">
        Submitting opens the counterfoil.app contact page in a new tab.
      </p>
    </form>
  );
}
