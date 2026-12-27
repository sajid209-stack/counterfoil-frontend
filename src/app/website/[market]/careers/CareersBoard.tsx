"use client";

import { useState } from "react";
import { Rows } from "@/app/website/_components/page";

export type Role = { title: string; dept: string };

const ALL = "All";

/** Open roles with a department filter. Every role links to the company's careers page. */
export function CareersBoard({ roles, href }: { roles: Role[]; href: string }) {
  const depts = [ALL, ...new Set(roles.map((r) => r.dept))];
  const [dept, setDept] = useState(ALL);
  return (
    <>
      <div role="group" aria-label="Filter by department" className="cf-v2-kinds">
        {depts.map((d) => (
          <button key={d} type="button" aria-pressed={dept === d} onClick={() => setDept(d)}>
            {d}
          </button>
        ))}
      </div>
      <div className="cf-in-roles" aria-live="polite">
        <Rows key={dept} items={roles.filter((r) => dept === ALL || r.dept === dept).map((r) => ({ title: r.title, body: r.dept, href }))} />
      </div>
    </>
  );
}
