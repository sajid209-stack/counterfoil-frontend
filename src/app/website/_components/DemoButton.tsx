"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Arrow } from "./ui";
import { bookDemo } from "./Nav";

/** A button that takes the visitor to the Book a demo section on this page (inner pages all have one). */
export function DemoButton({
  children = "Book a demo",
  variant = "primary",
  size = "md",
  arrow = false,
  className,
}: {
  children?: ReactNode;
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
  arrow?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={bookDemo}
      className={cn("cf-btn", variant === "primary" ? "cf-btn-primary" : "cf-btn-ghost", size === "sm" && "cf-btn-sm", className)}
    >
      {children}
      {arrow && <Arrow />}
    </button>
  );
}
