"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { controlClass } from "@/components/ui";
import { SYSTEM_EMAIL_GROUPS, emailCritical, emailName, emailTo, groupLabel, renderKind } from "../_lib/catalog";
import { Thumb } from "./Thumb";

export function Library() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const groups = useMemo(
    () =>
      SYSTEM_EMAIL_GROUPS.map((g) => ({
        ...g,
        items: g.kinds
          .map((kind) => ({ kind, name: emailName(kind), subject: renderKind(kind).subject }))
          .filter((i) => !query || i.name.toLowerCase().includes(query) || i.subject.toLowerCase().includes(query)),
      })).filter((g) => g.items.length > 0),
    [query],
  );
  const count = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="flex flex-col gap-major">
      <div className="flex flex-col gap-comfortable lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-xl font-semibold tracking-title text-fg">Counterfoil Emails</h1>
          <p className="mt-tight text-md text-muted">
            Every e-mail Counterfoil sends to the people who use it — account, security, team, alerts and billing. Written and sent by Counterfoil; businesses can&apos;t edit them.
          </p>
        </div>
        <div className="relative w-full lg:w-80">
          <Search size={16} strokeWidth={1.5} aria-hidden className="pointer-events-none absolute left-comfortable top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            aria-label="Search e-mails"
            placeholder="Search by name or subject"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={`${controlClass(false)} pl-10`}
          />
        </div>
      </div>

      {count === 0 && (
        <p role="status" className="card-surface p-section text-center text-sm text-muted">
          No e-mails match &ldquo;{q}&rdquo;.
        </p>
      )}

      {groups.map((g) => (
        <section key={g.key} aria-labelledby={`g-${g.key}`} data-group={g.key} className="flex flex-col gap-comfortable">
          <div>
            <h2 id={`g-${g.key}`} className="text-lg font-semibold tracking-title text-fg">
              {groupLabel(g.key).name}
              <span className="ml-tight text-sm font-normal text-muted">{g.items.length}</span>
            </h2>
            <p className="text-sm text-muted">{groupLabel(g.key).about}</p>
          </div>
          <ul className="grid gap-section sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {g.items.map((i) => (
              <li key={i.kind}>
                <Link
                  href={`/emails/${i.kind}`}
                  data-card={i.kind}
                  className="card-surface group flex h-full flex-col overflow-hidden transition-colors duration-quick hover:border-strong"
                >
                  <Thumb kind={i.kind} title={`${i.name} preview`} />
                  <div className="flex flex-1 flex-col gap-inline border-t border-hairline p-card">
                    <div className="flex items-start justify-between gap-tight">
                      <h3 className="min-w-0 text-md font-semibold text-fg">{i.name}</h3>
                      {emailCritical(i.kind) && (
                        <span className="inline-flex shrink-0 items-center gap-inline rounded-full bg-subtle px-tight text-xs font-medium text-fg-secondary">
                          <ShieldCheck size={12} strokeWidth={1.75} aria-hidden />
                          Security
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-sm text-fg">{i.subject}</p>
                    <p className="mt-auto pt-inline text-xs text-muted">To: {emailTo(i.kind)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
