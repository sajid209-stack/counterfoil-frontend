"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { Logo, LogoMark, SegmentedControl } from "@/components/ui";

const noop = () => () => {};

export function EmailsShell({ children }: { children: React.ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <div className="min-h-dvh bg-surface text-fg">
      <a
        href="#emails-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-tight focus:top-tight focus:z-50 focus:rounded-control focus:bg-card focus:px-comfortable focus:py-tight focus:text-sm focus:font-medium focus:shadow-md"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-hairline bg-chrome dark:border-line">
        <div className="mx-auto flex w-full max-w-[90rem] items-center gap-x-comfortable px-gutter py-tight">
          <Link href="/emails" className="flex min-h-11 items-center gap-comfortable rounded-control">
            <span className="sm:hidden">
              <LogoMark size={24} />
            </span>
            <span className="hidden sm:inline-flex">
              <Logo size={20} />
            </span>
            <span aria-hidden className="hidden h-5 w-px bg-line sm:block" />
            <span className="text-md font-semibold tracking-title text-fg">Emails</span>
          </Link>

          <div className="ml-auto flex items-center gap-tight">
            {mounted && (
              <SegmentedControl
                tone="neutral"
                aria-label="Site theme"
                value={resolvedTheme === "dark" ? "dark" : "light"}
                onChange={(v) => setTheme(v)}
                options={[
                  { value: "light", label: <span className="max-sm:sr-only">Light</span>, icon: <Sun size={14} strokeWidth={1.5} aria-hidden /> },
                  { value: "dark", label: <span className="max-sm:sr-only">Dark</span>, icon: <Moon size={14} strokeWidth={1.5} aria-hidden /> },
                ]}
              />
            )}
            <Link
              href="/dashboard"
              aria-label="Back to Counterfoil"
              className="inline-flex min-h-11 items-center gap-tight rounded-control px-comfortable text-sm text-muted transition-colors duration-quick hover:text-fg"
            >
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden />
              <span className="hidden md:inline">Back to Counterfoil</span>
              <span className="md:hidden">Back</span>
            </Link>
          </div>
        </div>
      </header>
      <main id="emails-main" tabIndex={-1} className="mx-auto w-full max-w-[90rem] px-gutter py-wide outline-none">
        {children}
      </main>
    </div>
  );
}
