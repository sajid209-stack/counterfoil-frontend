"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { LinkButton } from "./ui";

export const NAV_LINKS = [
  { href: "#features", label: "Product" },
  { href: "#till", label: "Till" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "Questions" },
] as const;

/**
 * v9: a full-width bar at the top of the page that, once the page moves,
 * gathers itself into a floating glass pill with an ember reading-progress
 * hairline along its foot. It steps out of the way while you read downwards
 * and comes back the moment you scroll up. State changes only on those
 * discrete flips, never per frame.
 */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - lastY.current;
      setScrolled(y > 24);
      if (Math.abs(dy) > 6) {
        setHidden(dy > 0 && y > 480);
        lastY.current = y;
      }
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      if (frame) cancelAnimationFrame(frame);
    };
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

  const pill = scrolled && !open;

  return (
    <header data-site-nav className={cn("cf-nav sticky top-0 z-50 h-[72px]", hidden && !open && "cf-nav-hidden")}>
      <nav aria-label="Website" className={cn("cf-nav-bar mx-auto flex items-center gap-8", pill && "cf-nav-pill backdrop-blur-xl backdrop-saturate-150", open && "cf-nav-open")}>
        <Link href="/website" aria-label="Counterfoil home" className="flex min-h-11 shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-counterfoil-dark.png" alt="Counterfoil" className="h-5 w-auto" />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="cf-nav-link rounded-lg px-3 py-2 text-[15px] text-[var(--cf-body)] transition-colors duration-200 hover:text-[var(--cf-fg)]">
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
        <span aria-hidden className="cf-nav-progress">
          <span className="cf-progress block h-full w-full" />
        </span>
      </nav>
      <div id="site-menu" hidden={!open} className="cf-menu fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto px-5 pb-10 pt-4 md:hidden">
        <ul className="flex flex-col">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} className="cf-menu-item border-b border-[var(--cf-line)]" style={{ ["--cf-line" as string]: i }}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center text-[26px] font-medium tracking-[-0.03em] text-[var(--cf-fg)]">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="cf-menu-item mt-8 flex flex-col gap-3" style={{ ["--cf-line" as string]: NAV_LINKS.length }}>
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
