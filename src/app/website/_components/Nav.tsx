"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { LinkButton } from "./ui";

export const NAV_LINKS = [
  { href: "#product", label: "Product" },
  { href: "#till", label: "Till" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "Questions" },
] as const;

/** Translucent ink with blur; the hairline fades in once the page moves. */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      data-site-nav
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-xl transition-[border-color] duration-300",
        scrolled || open ? "border-[var(--cf-line)]" : "border-transparent",
      )}
      style={{ background: open ? "#0a0a09" : "rgb(10 10 9 / 0.72)" }}
    >
      <nav aria-label="Website" className="mx-auto flex h-16 max-w-[1264px] items-center gap-8 px-5 md:px-8">
        <Link href="/website" aria-label="Counterfoil home" className="flex min-h-11 shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-counterfoil-dark.png" alt="Counterfoil" className="h-5 w-auto" />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-lg px-3 py-2 text-[15px] text-[var(--cf-body)] transition-colors duration-200 hover:text-[var(--cf-fg)]">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto hidden items-center gap-4 md:flex">
          <Link href="/sign-in" className="text-[15px] text-[var(--cf-body)] transition-colors duration-200 hover:text-[var(--cf-fg)]">
            Sign in
          </Link>
          <LinkButton href="/sign-up" size="sm">
            Start free
          </LinkButton>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="ml-auto grid h-11 w-11 place-items-center rounded-lg text-[var(--cf-fg)] md:hidden"
        >
          {open ? <X size={22} strokeWidth={1.8} /> : <Menu size={22} strokeWidth={1.8} />}
        </button>
      </nav>
      <div id="site-menu" hidden={!open} className="h-[calc(100dvh-4rem)] overflow-y-auto px-5 pb-10 pt-4 md:hidden" style={{ background: "#0a0a09" }}>
        <ul className="flex flex-col">
          {NAV_LINKS.map((l) => (
            <li key={l.href} className="border-b border-[var(--cf-line)]">
              <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center text-[22px] font-medium tracking-[-0.02em] text-[var(--cf-fg)]">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3">
          <LinkButton href="/sign-up" className="w-full">
            Start free
          </LinkButton>
          <LinkButton href="/sign-in" variant="ghost" className="w-full">
            Sign in
          </LinkButton>
        </div>
      </div>
    </header>
  );
}
