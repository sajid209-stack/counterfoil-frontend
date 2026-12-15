"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type PickerOption = { value: string; label: string; hint?: string; group?: string };

/**
 * A select-only combobox (WAI-ARIA APG pattern): focus stays on the trigger,
 * aria-activedescendant points at the highlighted option. Arrows, Home/End,
 * Enter/Space, Escape, Tab and type-ahead work as on a native select.
 */
export function Picker({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose",
  icon,
  suffix,
}: {
  label: string;
  value: string;
  options: PickerOption[];
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: ReactNode;
  suffix?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const current = options.find((o) => o.value === value);
  const optId = (i: number) => `${id}-o${i}`;

  const show = () => {
    const i = options.findIndex((o) => o.value === value);
    setActive(i < 0 ? 0 : i);
    setOpen(true);
  };
  const pick = (i: number) => {
    const o = options[i];
    if (o) onChange(o.value);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    const move = (i: number) => {
      e.preventDefault();
      if (!open) show();
      setActive(Math.max(0, Math.min(last, i)));
    };
    switch (e.key) {
      case "ArrowDown":
        return open ? move(active + 1) : (e.preventDefault(), show());
      case "ArrowUp":
        return open ? move(active - 1) : (e.preventDefault(), show());
      case "Home":
        return move(0);
      case "End":
        return move(last);
      case "PageDown":
        return move(active + 6);
      case "PageUp":
        return move(active - 6);
      case "Enter":
      case " ":
        e.preventDefault();
        return open ? pick(active) : show();
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
        }
        return;
      case "Tab":
        if (open) pick(active);
        return;
    }
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      const t = typed.current;
      t.text = now - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
      t.at = now;
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(t.text));
      if (hit >= 0) {
        if (!open) show();
        setActive(hit);
      }
    }
  };

  return (
    <div ref={root} className="cf-pick" data-open={open ? "" : undefined}>
      <span id={`${id}-l`} className="cf-pick-label">
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-l ${id}-v`}
        aria-activedescendant={open ? optId(active) : undefined}
        className="cf-pick-btn"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        {icon}
        <span id={`${id}-v`} className="cf-pick-value" data-empty={current ? undefined : ""}>
          {current ? current.label : placeholder}
          {current && suffix ? <small>{suffix}</small> : null}
        </span>
        <svg aria-hidden viewBox="0 0 16 16" className="cf-pick-caret">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <ul ref={list} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-l`} tabIndex={-1} className="cf-pick-list" data-lenis-prevent hidden={!open}>
        {options.map((o, i) => {
          const head = o.group && o.group !== options[i - 1]?.group ? o.group : null;
          return [
            head ? (
              <li key={`h-${head}`} role="presentation" aria-hidden className="cf-pick-head">
                {head}
              </li>
            ) : null,
            <li
              key={o.value}
              id={optId(i)}
              data-i={i}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active ? "" : undefined}
              className="cf-pick-opt"
              onPointerMove={() => setActive(i)}
              onClick={() => pick(i)}
            >
              <span>{o.label}</span>
              {o.hint ? <small>{o.hint}</small> : null}
              <svg aria-hidden viewBox="0 0 16 16" className="cf-pick-tick">
                <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </li>,
          ];
        })}
      </ul>
    </div>
  );
}
