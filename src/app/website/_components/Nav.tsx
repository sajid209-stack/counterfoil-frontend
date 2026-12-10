"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Pill } from "./quiet";

export const NAV_LINKS = [
  { href: "#journey", label: "Product" },
  { href: "#try", label: "Try it" },
  { href: "#bangladesh", label: "Bangladesh" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "Questions" },
] as const;

/**
 * v12: Linear's bar. 64px, logo left, links right, a hairline and a blur once
 * the page has moved. It steps out of the way while reading downwards and comes
 * back on the way up. State changes only on those flips, never per frame.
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


  return (
    <header data-site-nav className={cn("cf-q-nav sticky top-0 z-50 h-16", scrolled && !open && "cf-q-nav-scrolled backdrop-blur-xl backdrop-saturate-150", hidden && !open && "cf-q-nav-hidden")}>
      <nav aria-label="Website" className="mx-auto flex h-full w-full max-w-[1440px] items-center gap-8 px-5 md:px-14">
        <Link href="/website" aria-label="Counterfoil home" className="flex min-h-11 shrink-0 items-center md:pl-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-counterfoil-dark.png" alt="Counterfoil" className="h-[18px] w-auto" />
        </Link>
        <ul className="ml-auto hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="inline-flex min-h-9 items-center rounded-md px-3 text-[13px] text-[var(--cf-body)] transition-colors duration-200 hover:text-[var(--cf-fg)]">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <span aria-hidden className="hidden h-4 w-px bg-[var(--cf-line-strong)] md:block" />
        <div className="hidden items-center gap-4 md:flex md:pr-8">
          <Link href="/sign-in" className="text-[13px] text-[var(--cf-body)] transition-colors duration-200 hover:text-[var(--cf-fg)]">
            Sign in
          </Link>
          <Pill href="/sign-up" size="sm">
            Start free
          </Pill>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="ml-auto grid h-11 w-11 place-items-center rounded-lg text-[var(--cf-fg)] md:hidden"
        >
          {open ? <X size={22} strokeWidth={1.6} /> : <Menu size={22} strokeWidth={1.6} />}
        </button>
      </nav>
      <div id="site-menu" hidden={!open} className="cf-menu fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-[var(--cf-bg)] px-5 pb-10 pt-4 md:hidden">
        <ul className="flex flex-col">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} className="cf-menu-item border-b border-[var(--cf-line)]" style={{ ["--cf-line-i" as string]: i }}>
              <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center text-[22px] font-[590] tracking-[-0.02em] text-[var(--cf-fg)]">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3">
          <Pill href="/sign-up" className="w-full">
            Start free
          </Pill>
          <Pill href="/sign-in" variant="quiet" className="w-full">
            Sign in
          </Pill>
        </div>
      </div>
    </header>
  );
}
