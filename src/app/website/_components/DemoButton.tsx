"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Arrow } from "./ui";
import { bookDemo } from "./Nav";

/** Takes the visitor to where a demo is booked: the home page's own section, else the contact page. */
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
