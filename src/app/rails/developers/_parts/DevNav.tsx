"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { MARKETPLACE } from "../../_lib/data";
import { CopyButton } from "./Copy";

const LINKS = [
  { href: "/rails/developers", label: "API credentials" },
  { href: "/rails/developers/webhooks", label: "Webhooks" },
  { href: "/rails/developers/calls", label: "API calls" },
  { href: "/rails/developers/guide", label: "Integration guide" },
];

/**
 * The developer area's own tab row, on phones only (on desktop the side rail already
 * lists these four pages), and the fact every page needs: where to send requests.
 */
export function DevNav() {
  const path = usePathname().replace(/\/$/, "");
  return (
    <div className="flex flex-col gap-comfortable">
      <nav aria-label="Developers" className="-mx-gutter md:hidden overflow-x-auto border-b border-hairline px-gutter [scrollbar-width:none]">
        <ul className="flex min-w-max gap-major">
          {LINKS.map((l) => {
            const current = path === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "-mb-px flex h-11 items-center whitespace-nowrap border-b-2 text-sm font-medium transition-colors duration-quick",
                    current ? "border-ember-solid text-fg" : "border-transparent text-muted hover:text-fg",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <dl className="flex flex-col gap-x-major gap-y-inline text-sm sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex min-w-0 items-center gap-tight">
          <dt className="text-muted">Production</dt>
          <dd className="min-w-0"><span className="break-all font-mono text-sm text-fg">{MARKETPLACE.apiBase.production}</span></dd>
          <CopyButton text={MARKETPLACE.apiBase.production} label="production base URL" />
        </div>
        <div className="flex min-w-0 items-center gap-tight">
          <dt className="text-muted">Staging</dt>
          <dd className="min-w-0"><span className="break-all font-mono text-sm text-fg">{MARKETPLACE.apiBase.staging}</span></dd>
          <CopyButton text={MARKETPLACE.apiBase.staging} label="staging base URL" />
        </div>
        <div className="text-muted">Every path starts with <span className="font-mono text-fg">/rails/v2</span>.</div>
      </dl>
    </div>
  );
}
