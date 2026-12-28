"use client";

import { useState } from "react";
import { MarketLink } from "@/app/website/_market/client";
import { Arrow } from "@/app/website/_components/ui";
import type { Role } from "@/app/website/_content/careers";

type Line = Pick<Role, "slug" | "title" | "dept" | "place" | "kind" | "line">;

/** Open roles under their teams, with the place and the kind of job on every line. */
export function RoleList({ roles }: { roles: Line[] }) {
  const all = "All teams", teams = [...new Set(roles.map((r) => r.dept))];
  const [team, setTeam] = useState(all);
  return (
    <>
      <div role="group" aria-label="Team" className="cf-v2-kinds">
        {[all, ...teams].map((t) => (
          <button key={t} type="button" aria-pressed={team === t} onClick={() => setTeam(t)}>
            {t} <span>{t === all ? roles.length : roles.filter((r) => r.dept === t).length}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {teams.filter((t) => team === all || t === team).map((t) => (
          <section key={t} aria-label={t} className="cf-roles">
            <h3>{t}</h3>
            <ul>
              {roles.filter((r) => r.dept === t).map((r) => (
                <li key={r.slug}>
                  <MarketLink href={`/website/careers/${r.slug}`}>
                    <span>
                      <b>{r.title}</b>
                      <em>{r.line}</em>
                    </span>
                    <small>
                      {r.place}
                      <br />
                      {r.kind}
                    </small>
                    <Arrow />
                  </MarketLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
