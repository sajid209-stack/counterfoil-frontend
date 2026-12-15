"use client";

import { useState } from "react";
import { Arrow } from "../_components/ui";
import { SiteLink } from "../_components/page";
import "../_styles/company.css";

export type Role = { title: string; location?: string; dept: string };

const ALL = "All departments";

/** Open roles with a department filter. Every role links to the company's careers page. */
export function CareersBoard({ roles, href }: { roles: Role[]; href: string }) {
  const depts = Array.from(new Set(roles.map((r) => r.dept)));
  const [dept, setDept] = useState(ALL);
  const shown = depts.filter((d) => dept === ALL || d === dept);

  return (
    <div>
      <div role="group" aria-label="Filter by department" className="cf-co-chips">
        {[ALL, ...depts].map((d) => {
          const n = d === ALL ? roles.length : roles.filter((r) => r.dept === d).length;
          return (
            <button key={d} type="button" className="cf-co-chip" aria-pressed={dept === d} onClick={() => setDept(d)}>
              {d}
              <span className="cf-co-chip-n">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-12" aria-live="polite">
        {shown.map((d) => {
          const rs = roles.filter((r) => r.dept === d);
          return (
            <section key={d} className="cf-co-dept" aria-label={d}>
              <h3 className="cf-co-dept-title">
                {d} <span>{rs.length}</span>
              </h3>
              <ul className="cf-co-list">
                {rs.map((r) => (
                  <li key={r.title} className="cf-co-row cf-co-role">
                    <span className="cf-co-name">{r.title}</span>
                    {r.location && <span className="cf-co-sub">{r.location}</span>}
                    <SiteLink href={href} className="cf-co-role-link">
                      <span>
                        View role<span className="sr-only">, {r.title}</span>
                      </span>
                      <Arrow />
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
