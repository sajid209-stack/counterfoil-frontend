"use client";

import { useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CircleAlert, CircleCheck, Plus, RotateCcw, X } from "lucide-react";
import { Button, SegmentedControl, controlClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { EmailBrand } from "@/lib/api/types";
import { FONTS, contrast, textOn } from "@/lib/emailHtml";
import { SettingRow, SettingsSection, Switch } from "../../_components/SettingsKit";
import { ACCENT_SWATCHES, isHttpUrl } from "../_lib/model";
import { ColorField } from "./ColorField";
import { PlaceholderChips, UnknownPlaceholders } from "./PlaceholderChips";

const MAX_SOCIAL = 6;
const WHITE = "#FFFFFF"; // ds-exception: compared with textOn(), which returns the e-mail's own literal

/** The result of a contrast check, in words and a glyph: never colour alone. */
function Check({ ratio, goodLabel, badLabel }: { ratio: number; goodLabel: string; badLabel: string }) {
  const ok = ratio >= 4.5;
  const Icon = ok ? CircleCheck : CircleAlert;
  return (
    <p className={cn("flex items-start gap-tight text-xs leading-relaxed", ok ? "text-success" : "text-warning")}>
      <Icon size={14} strokeWidth={1.75} aria-hidden className="mt-px shrink-0" />
      <span>{ok ? goodLabel : badLabel}</span>
    </p>
  );
}

/**
 * Brand: the look every e-mail shares. Change it here once and all six follow,
 * which is how Shopify, Postmark and Mailchimp split a layout from its words.
 */
export function BrandPanel({
  brand,
  onChange,
  hasLogo,
  isDefault,
  onReset,
  socialErrors,
}: {
  brand: EmailBrand;
  onChange: (patch: Partial<EmailBrand>) => void;
  hasLogo: boolean;
  isDefault: boolean;
  onReset: () => void;
  socialErrors: boolean;
}) {
  const t = useTranslations("emails");
  const footer = useRef<HTMLTextAreaElement>(null);

  const on = textOn(brand.accent);
  const buttonRatio = brand.buttonStyle === "solid" ? contrast(brand.accent, on) : contrast(brand.accent, brand.surface);
  const bodyRatio = contrast(brand.text, brand.surface);

  const setSocial = (i: number, patch: Partial<{ label: string; url: string }>) =>
    onChange({ social: brand.social.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  return (
    <div className="flex flex-col gap-section">
      <SettingsSection title={t("brand.title")} description={t("brand.description")}>
        <SettingRow label={t("brand.logo")} description={hasLogo ? t("brand.logoDesc") : undefined} trailing labelFor={false}>
          {({ labelId }) => <Switch checked={brand.showLogo} onChange={(showLogo) => onChange({ showLogo })} labelledBy={labelId} />}
        </SettingRow>
        {brand.showLogo && !hasLogo && (
          <p className="px-card pb-comfortable text-sm leading-relaxed text-muted">
            {t("brand.noLogo")}{" "}
            <Link href="/settings/business" className="font-medium text-brand-foreground underline underline-offset-2">
              {t("brand.noLogoLink")}
            </Link>
          </p>
        )}
        {brand.showLogo && (
          <>
            <SettingRow label={t("brand.logoAlign")} layout="stack" labelFor={false}>
              {({ labelId }) => (
                <SegmentedControl
                  aria-labelledby={labelId}
                  value={brand.logoAlign}
                  onChange={(v) => onChange({ logoAlign: v as EmailBrand["logoAlign"] })}
                  options={[
                    { value: "left", label: t("brand.alignLeft") },
                    { value: "center", label: t("brand.alignCenter") },
                  ]}
                />
              )}
            </SettingRow>
            <SettingRow label={t("brand.logoSize")} layout="stack">
              {({ id }) => (
                <div className="flex items-center gap-section">
                  <input
                    id={id}
                    type="range"
                    min={24}
                    max={80}
                    step={4}
                    value={brand.logoHeight}
                    onChange={(e) => onChange({ logoHeight: Number(e.target.value) })}
                    aria-valuetext={t("brand.px", { n: brand.logoHeight })}
                    className="h-11 min-w-0 flex-1 accent-ember"
                  />
                  <span className="w-12 shrink-0 text-right text-sm tabular-nums text-muted">{t("brand.px", { n: brand.logoHeight })}</span>
                </div>
              )}
            </SettingRow>
          </>
        )}
      </SettingsSection>

      <SettingsSection title={t("brand.colours")} description={t("brand.coloursDesc")}>
        <SettingRow label={t("brand.accent")} description={t("brand.accentDesc")} layout="stack">
          {({ id }) => (
            <div className="flex flex-col gap-comfortable">
              <ColorField
                id={id}
                value={brand.accent}
                onChange={(accent) => onChange({ accent })}
                label={t("brand.accent")}
                swatches={ACCENT_SWATCHES}
              />
              <div className="flex flex-wrap items-center gap-comfortable rounded-sm bg-muted-wash px-comfortable py-tight">
                <span
                  aria-hidden
                  className="inline-flex h-8 items-center rounded-sm px-section text-sm font-semibold"
                  style={
                    brand.buttonStyle === "solid"
                      ? { backgroundColor: brand.accent, color: on }
                      : { border: `2px solid ${brand.accent}`, color: brand.accent, backgroundColor: brand.surface }
                  }
                >
                  {t("brand.sampleButton")}
                </span>
                <span className="min-w-0 flex-1 basis-40 text-xs text-muted">
                  {brand.buttonStyle === "solid" ? t("brand.flips", { colour: on === WHITE ? t("brand.white") : t("brand.darkInk") }) : t("brand.flipsOutline")}
                </span>
              </div>
              <Check ratio={buttonRatio} goodLabel={t("brand.contrastGood", { ratio: buttonRatio.toFixed(1) })} badLabel={t("brand.contrastBad", { ratio: buttonRatio.toFixed(1) })} />
            </div>
          )}
        </SettingRow>
        <SettingRow label={t("brand.background")} description={t("brand.backgroundDesc")} layout="stack">
          {({ id }) => <ColorField id={id} value={brand.background} onChange={(background) => onChange({ background })} label={t("brand.background")} />}
        </SettingRow>
        <SettingRow label={t("brand.surface")} description={t("brand.surfaceDesc")} layout="stack">
          {({ id }) => <ColorField id={id} value={brand.surface} onChange={(surface) => onChange({ surface })} label={t("brand.surface")} />}
        </SettingRow>
        <SettingRow label={t("brand.text")} layout="stack">
          {({ id }) => (
            <div className="flex flex-col gap-tight">
              <ColorField id={id} value={brand.text} onChange={(text) => onChange({ text })} label={t("brand.text")} />
              <Check ratio={bodyRatio} goodLabel={t("brand.textGood", { ratio: bodyRatio.toFixed(1) })} badLabel={t("brand.textBad", { ratio: bodyRatio.toFixed(1) })} />
            </div>
          )}
        </SettingRow>
      </SettingsSection>

      <SettingsSection title={t("brand.shape")} description={t("brand.shapeDesc")}>
        <SettingRow label={t("brand.font")} layout="stack" labelFor={false}>
          {({ labelId }) => (
            <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-3 gap-tight">
              {(["system", "serif", "rounded"] as const).map((f) => {
                const sel = brand.font === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => onChange({ font: f })}
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center gap-inline rounded-control border px-tight py-comfortable transition-colors duration-quick",
                      sel ? "border-ember bg-ember-wash text-fg" : "border-line bg-card text-fg hover:bg-muted-wash",
                    )}
                  >
                    {/* ds-exception: the sample is drawn in the e-mail's own face */}
                    <span aria-hidden className="text-lg leading-none" style={{ fontFamily: FONTS[f] }}>
                      Aa
                    </span>
                    <span className="text-xs text-muted">{t(`brand.fonts.${f}`)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </SettingRow>
        <SettingRow label={t("brand.corners")} layout="stack" labelFor={false}>
          {({ labelId }) => (
            <SegmentedControl
              aria-labelledby={labelId}
              value={brand.corners}
              onChange={(v) => onChange({ corners: v as EmailBrand["corners"] })}
              options={[
                { value: "square", label: t("brand.cornersSquare") },
                { value: "soft", label: t("brand.cornersSoft") },
                { value: "round", label: t("brand.cornersRound") },
              ]}
            />
          )}
        </SettingRow>
        <SettingRow label={t("brand.buttonStyle")} layout="stack" labelFor={false}>
          {({ labelId }) => (
            <SegmentedControl
              aria-labelledby={labelId}
              value={brand.buttonStyle}
              onChange={(v) => onChange({ buttonStyle: v as EmailBrand["buttonStyle"] })}
              options={[
                { value: "solid", label: t("brand.buttonSolid") },
                { value: "outline", label: t("brand.buttonOutline") },
              ]}
            />
          )}
        </SettingRow>
      </SettingsSection>

      <SettingsSection title={t("brand.footerTitle")} description={t("brand.footerDesc")}>
        <SettingRow label={t("brand.footer")} layout="stack">
          {({ id }) => (
            <div className="flex flex-col gap-tight">
              <textarea
                ref={footer}
                id={id}
                rows={3}
                value={brand.footer}
                onChange={(e) => onChange({ footer: e.target.value })}
                className={cn(controlClass(false, true), "min-h-24 resize-y leading-relaxed")}
              />
              <PlaceholderChips target={footer} value={brand.footer} onChange={(footerText) => onChange({ footer: footerText })} kind="confirmation" field={t("brand.footer")} brandOnly />
              <UnknownPlaceholders text={brand.footer} />
            </div>
          )}
        </SettingRow>
        <SettingRow label={t("brand.showAddress")} description={t("brand.showAddressDesc")} trailing labelFor={false}>
          {({ labelId }) => <Switch checked={brand.showAddress} onChange={(showAddress) => onChange({ showAddress })} labelledBy={labelId} />}
        </SettingRow>
        <SettingRow label={t("brand.showContact")} description={t("brand.showContactDesc")} trailing labelFor={false}>
          {({ labelId }) => <Switch checked={brand.showContact} onChange={(showContact) => onChange({ showContact })} labelledBy={labelId} />}
        </SettingRow>
      </SettingsSection>

      <SettingsSection title={t("brand.socialTitle")} description={t("brand.socialDesc")}>
        <div className="flex flex-col gap-comfortable px-card pb-card">
          {brand.social.length === 0 && <p className="text-sm text-muted">{t("brand.socialEmpty")}</p>}
          {brand.social.map((s, i) => {
            const urlBad = s.url.trim() !== "" && !isHttpUrl(s.url);
            const incomplete = socialErrors && (!s.label.trim() || !isHttpUrl(s.url));
            return (
              <div key={i} className="flex items-start gap-tight">
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-tight sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <input
                    type="text"
                    value={s.label}
                    placeholder={t("brand.socialLabel")}
                    aria-label={t("brand.socialLabelN", { n: i + 1 })}
                    onChange={(e) => setSocial(i, { label: e.target.value })}
                    className={controlClass(incomplete && !s.label.trim())}
                  />
                  <input
                    type="url"
                    inputMode="url"
                    value={s.url}
                    placeholder="https://"
                    aria-label={t("brand.socialUrlN", { n: i + 1 })}
                    aria-invalid={urlBad || undefined}
                    onChange={(e) => setSocial(i, { url: e.target.value })}
                    className={controlClass(urlBad || (incomplete && !isHttpUrl(s.url)))}
                  />
                </div>
                <Button
                  variant="tertiary"
                  size="icon"
                  aria-label={t("brand.socialRemove", { n: i + 1 })}
                  onClick={() => onChange({ social: brand.social.filter((_, j) => j !== i) })}
                  icon={<X size={16} strokeWidth={1.5} aria-hidden />}
                />
              </div>
            );
          })}
          {socialErrors && <p className="text-xs text-danger">{t("brand.socialInvalid")}</p>}
          <div>
            <Button
              variant="secondary"
              size="sm"
              disabled={brand.social.length >= MAX_SOCIAL}
              icon={<Plus size={14} strokeWidth={1.75} aria-hidden />}
              onClick={() => onChange({ social: [...brand.social, { label: "", url: "" }] })}
            >
              {t("brand.socialAdd")}
            </Button>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title={t("brand.darkTitle")}>
        <SettingRow label={t("brand.dark")} description={t("brand.darkDesc")} trailing labelFor={false}>
          {({ labelId, describedBy }) => <Switch checked={brand.darkMode} onChange={(darkMode) => onChange({ darkMode })} labelledBy={labelId} describedBy={describedBy} />}
        </SettingRow>
      </SettingsSection>
      {!isDefault && (
        <div>
          <Button variant="tertiary" size="sm" icon={<RotateCcw size={14} strokeWidth={1.5} aria-hidden />} onClick={onReset}>
            {t("brand.reset")}
          </Button>
        </div>
      )}
    </div>
  );
}
