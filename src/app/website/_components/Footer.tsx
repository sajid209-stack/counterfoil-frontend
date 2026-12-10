import "../_styles/footer.css";
import Link from "next/link";
import { Wrap } from "./quiet";

/* Linear's footer: the mark on the left, short columns, small grey type.
   Every link goes somewhere real in this app. */
const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#journey" },
      { label: "Try the till", href: "#try" },
      { label: "Bangladesh", href: "#bangladesh" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Live demo",
    links: [
      { label: "Office", href: "/dashboard" },
      { label: "Till", href: "/pos" },
      { label: "Scanner", href: "/scan" },
      { label: "Calendar", href: "/calendar" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Start free", href: "/sign-up" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Questions", href: "#faq" },
      { label: "Talk to us", href: "mailto:hello@counterfoil.app" },
    ],
  },
];

const link = "inline-flex min-h-11 items-center text-[13px] text-[var(--cf-body)] transition-colors hover:text-[var(--cf-fg)] md:min-h-7";

export function Footer() {
  return (
    <footer className="cf-ft border-t border-[var(--cf-line)]">
      <Wrap className="pb-12 pt-14 md:pt-16">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-8">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-counterfoil-dark.png" alt="Counterfoil" className="h-[18px] w-auto" />
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-[13px] font-[510] text-[var(--cf-fg)]">{c.title}</p>
              <ul className="mt-3 flex flex-col">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.href.startsWith("/") ? (
                      <Link href={l.href} className={link}>
                        {l.label}
                      </Link>
                    ) : (
                      <a href={l.href} className={link}>
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-16 text-[12px] text-[var(--cf-faint)] md:px-8">© 2026 Ternary Solutions</p>
      </Wrap>
      {/* Decorative ground mark: the logotype is lowercase. The nav already carries the logo. */}
      <div className="cf-ft-mark" aria-hidden>
        <span className="cf-ft-word">counterfoil</span>
        <span className="cf-ft-perf" />
        <span className="cf-ft-notch" data-s="l" />
        <span className="cf-ft-notch" data-s="r" />
        <span className="cf-ft-bead" />
      </div>
    </footer>
  );
}
