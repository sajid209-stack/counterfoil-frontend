"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { controlClass } from "@/components/ui";
import { isHex } from "@/lib/emailHtml";

const BLACK = "#000000"; // ds-exception: the native colour input needs a literal while the hex is half typed

const norm = (v: string) => {
  const h = v.trim().replace(/^#?/, "#");
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`.toUpperCase() : h.toUpperCase();
};

/**
 * A colour: the system's own picker behind a swatch, a hex field, and optional
 * one-press swatches. The hex field holds what is being typed until it is a
 * real colour, so half a hex never reaches the preview.
 */
export function ColorField({
  id,
  value,
  onChange,
  label,
  swatches,
  swatchLabel,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  label: string;
  swatches?: string[];
  swatchLabel?: (hex: string) => string;
}) {
  const t = useTranslations("emails");
  const [typed, setTyped] = useState<string | null>(null);
  const shown = typed ?? value;
  const bad = typed !== null && !isHex(typed);

  return (
    <div className="flex flex-col gap-tight">
      <div className="flex items-center gap-tight">
        <label className="relative block h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-control border border-strong focus-within:outline focus-within:outline-2 focus-within:outline-ring">
          <span aria-hidden className="absolute inset-0" style={{ backgroundColor: value }} />
          <input
            type="color"
            aria-label={t("brand.picker", { name: label })}
            value={isHex(value) && value.length === 7 ? value : BLACK}
            onChange={(e) => {
              setTyped(null);
              onChange(e.target.value.toUpperCase());
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        <input
          id={id}
          type="text"
          value={shown}
          maxLength={7}
          spellCheck={false}
          autoCapitalize="characters"
          aria-label={label}
          aria-invalid={bad || undefined}
          onChange={(e) => {
            const v = e.target.value;
            setTyped(v);
            if (isHex(v)) onChange(norm(v));
          }}
          onBlur={() => setTyped(null)}
          className={cn(controlClass(bad), "w-32 font-mono uppercase")}
        />
      </div>
      {swatches && (
        <div role="group" aria-label={t("brand.presets", { name: label })} className="flex flex-wrap gap-tight">
          {swatches.map((hex) => {
            const on = value.toUpperCase() === hex.toUpperCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  setTyped(null);
                  onChange(hex);
                }}
                aria-label={swatchLabel?.(hex) ?? hex}
                aria-pressed={on}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-full border transition-shadow duration-quick md:h-8 md:w-8",
                  on ? "border-fg ring-2 ring-inset ring-card" : "border-line",
                )}
                style={{ backgroundColor: hex }}
              >
                {on && <Check size={14} strokeWidth={2.25} aria-hidden className="text-on-solid mix-blend-difference" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
