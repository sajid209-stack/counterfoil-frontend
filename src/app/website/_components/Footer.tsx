import Link from "next/link";

/* Every link goes somewhere real in this app. */
const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Platform", href: "#features" },
      { label: "Till", href: "#till" },
      { label: "Pricing", href: "#pricing" },
      { label: "Questions", href: "#faq" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Start free", href: "/sign-up" },
      { label: "Live demo", href: "/" },
    ],
  },
];

const link = "inline-flex min-h-11 items-center text-[14px] text-[var(--cf-body)] transition-colors hover:text-[var(--cf-fg)] md:min-h-8";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--cf-line)]">
      <div className="mx-auto max-w-[1264px] px-5 pb-10 pt-16 md:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-counterfoil-dark.png" alt="Counterfoil" className="h-5 w-auto" />
            <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-[var(--cf-body)]">The system for places that sell time: tickets, sessions, courts and tours.</p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-[14px] font-medium text-[var(--cf-fg)]">{c.title}</p>
              <ul className="mt-3 flex flex-col">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.href.startsWith("#") ? (
                      <a href={l.href} className={link}>
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className={link}>
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-14 text-[13px] text-[var(--cf-faint)]">© 2026 Ternary Solutions</p>
      </div>
      {/* The wordmark fills from outline to solid as the page runs out. */}
      <div className="cf-wordmark-wrap overflow-hidden">
        <p aria-hidden className="cf-wordmark">counterfoil</p>
      </div>
    </footer>
  );
}
