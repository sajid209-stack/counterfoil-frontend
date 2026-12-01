"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ConfirmDialog, PageShell, SegmentedControl, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useApiQuery } from "@/lib/useApi";
import { getNotificationSettings, getOperator, getStaff, listLocations, updateOperator } from "@/lib/api";
import type { EmailBrand, EmailKind, EmailTemplate, Operator } from "@/lib/api/types";
import { DEFAULT_EMAIL_BRAND, EMAIL_KINDS, defaultEmailTemplate, emailBrandOf, renderEmail, sampleEmailData } from "@/lib/emailHtml";
import { formatMoney } from "@/lib/format";
import { DEMO_STAFF_ID } from "@/lib/session";
import { SaveBar, SectionSkeleton } from "../_components/SettingsKit";
import { BrandPanel } from "./_components/BrandPanel";
import { CounterfoilFamily } from "./_components/CounterfoilFamily";
import { MessagePanel } from "./_components/MessagePanel";
import { MessagePicker, WhenSent, type Selection } from "./_components/MessagePicker";
import { Preview } from "./_components/Preview";
import { SendTestModal } from "./_components/SendTestModal";
import { isHttpUrl, sameContent } from "./_lib/model";

interface Draft {
  brand: EmailBrand;
  templates: Partial<Record<EmailKind, EmailTemplate>>;
}

const fromOperator = (op: Operator): Draft => ({ brand: emailBrandOf(op), templates: structuredClone(op.emailTemplates ?? {}) });

/**
 * Settings → E-mails.
 *
 * Two layers, the way Shopify's notifications, Postmark's templates and
 * Mailchimp's editor all split it: ONE brand every message is wrapped in, and
 * the words of each message as blocks. The brand is changed once; a reminder is
 * reworded without touching the cancellation. Left, what you change; right,
 * the e-mail as a customer will see it, updating as you type. On a phone the
 * two are tabs, because side by side leaves neither enough room.
 */
export default function EmailsPage() {
  return (
    <Suspense fallback={null}>
      <EmailsScreen />
    </Suspense>
  );
}

function EmailsScreen() {
  const t = useTranslations("emails");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const family: "customer" | "counterfoil" = params.get("family") === "counterfoil" ? "counterfoil" : "customer";
  const setFamily = (next: "customer" | "counterfoil") => {
    const p = new URLSearchParams(params.toString());
    if (next === "counterfoil") p.set("family", "counterfoil");
    else p.delete("family");
    const q = p.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };
  const toast = useToast();
  const opQ = useApiQuery(() => getOperator(), []);
  const setQ = useApiQuery(() => getNotificationSettings(), []);
  const locQ = useApiQuery(() => listLocations({ pageSize: 100, filters: { status: "active" } }), []);
  const staffQ = useApiQuery(() => getStaff(DEMO_STAFF_ID), []);

  const [base, setBase] = useState<Draft | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [sel, setSel] = useState<Selection>("confirmation");
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [confirm, setConfirm] = useState<"message" | "brand" | null>(null);
  const [testing, setTesting] = useState(false);

  /* Defaults are made once: each call mints fresh block ids, and ids are what
     keep an open card open while its text changes. */
  const defaults = useMemo(() => Object.fromEntries(EMAIL_KINDS.map((k) => [k, defaultEmailTemplate(k)])) as Record<EmailKind, EmailTemplate>, []);

  const op = opQ.data;
  const saved = base ?? (op ? fromOperator(op) : null);
  const form = draft ?? saved;
  const dirty = draft !== null && saved !== null && JSON.stringify(draft) !== JSON.stringify(saved);

  const kind: EmailKind = sel === "brand" ? "confirmation" : sel;
  const template = form?.templates[kind] ?? defaults[kind];
  const brand = form?.brand ?? DEFAULT_EMAIL_BRAND;

  const venue = locQ.data?.data[0];
  const venueName = venue?.name;
  const venueAddress = venue ? [venue.addressLine1, venue.city].filter(Boolean).join(", ") : undefined;
  const currency = op?.currency;
  const data = useMemo(
    () =>
      sampleEmailData(op, kind, {
        money: (m) => formatMoney(m, currency),
        venue: venueName ? { name: venueName, address: venueAddress } : undefined,
      }),
    [op, kind, currency, venueName, venueAddress],
  );
  const renderFor = useCallback((dark: boolean) => renderEmail(brand, template, data, { dark }), [brand, template, data]);
  const renderedSubject = useMemo(() => renderFor(false).subject, [renderFor]);

  if (!form || !saved || !setQ.data) {
    return (
      <PageShell title={t("title")} description={t("description")}>
        <SectionSkeleton />
      </PageShell>
    );
  }

  const edited = new Set(EMAIL_KINDS.filter((k) => form.templates[k]));
  const brandEdited = JSON.stringify(form.brand) !== JSON.stringify(DEFAULT_EMAIL_BRAND);
  const kindName = t(`kinds.${kind}.name`);

  const setBrand = (patch: Partial<EmailBrand>) => setDraft({ ...form, brand: { ...form.brand, ...patch } });
  const setTemplate = (patch: Partial<EmailTemplate>) => {
    const next = { ...template, ...patch };
    const templates = { ...form.templates };
    // Written back to what the default says, it stops being "Edited".
    if (sameContent(next, defaults[kind])) delete templates[kind];
    else templates[kind] = next;
    setDraft({ ...form, templates });
  };

  const socialBad = form.brand.social.some((s) => !s.label.trim() || !isHttpUrl(s.url));
  const problems =
    EMAIL_KINDS.some((k) => {
      const tpl = form.templates[k];
      if (!tpl) return false;
      return !tpl.subject.trim() || tpl.blocks.some((b) => b.type === "button" && b.action === "url" && !isHttpUrl(b.url ?? ""));
    }) || socialBad;

  const save = async () => {
    if (problems) return;
    setSaving(true);
    const res = await updateOperator({ emailBrand: form.brand, emailTemplates: form.templates });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error.message);
      return;
    }
    setBase(fromOperator(res.data));
    setDraft(null);
    toast.success(t("saved"));
  };

  const confirmReset = () => {
    if (confirm === "brand") setDraft({ ...form, brand: structuredClone(DEFAULT_EMAIL_BRAND) });
    else {
      const templates = { ...form.templates };
      delete templates[kind];
      setDraft({ ...form, templates });
    }
    setConfirm(null);
    toast.success(t(confirm === "brand" ? "resetBrandDone" : "resetDone"));
  };

  return (
    <PageShell title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-section pb-hero">
        <div>
          <SegmentedControl
            tone="neutral"
            aria-label={t("family.label")}
            value={family}
            onChange={(v) => setFamily(v as "customer" | "counterfoil")}
            options={[
              { value: "customer", label: t("family.customer") },
              { value: "counterfoil", label: t("family.counterfoil") },
            ]}
          />
        </div>

        {/* Both families stay mounted so an unsaved draft survives the switch. */}
        <div hidden={family !== "customer"} className="flex flex-col gap-section">
        <div className="xl:hidden">
          <SegmentedControl
            fullWidth
            aria-label={t("tabs.label")}
            value={tab}
            onChange={(v) => setTab(v as "edit" | "preview")}
            options={[
              { value: "edit", label: t("tabs.edit") },
              { value: "preview", label: t("tabs.preview") },
            ]}
          />
        </div>

        <div className="flex flex-col gap-section xl:flex-row xl:gap-major">
          <div className={cn("min-w-0 flex-col gap-section xl:flex xl:w-[420px] xl:shrink-0 xl:self-start", tab === "edit" ? "flex" : "hidden")}>
            <MessagePicker value={sel} onChange={setSel} edited={edited} brandEdited={brandEdited} />
            {sel === "brand" ? (
              <BrandPanel
                brand={form.brand}
                onChange={setBrand}
                hasLogo={!!op?.logo}
                isDefault={!brandEdited}
                onReset={() => setConfirm("brand")}
                socialErrors={socialBad}
              />
            ) : (
              <>
                <WhenSent kind={kind} settings={setQ.data} />
                <MessagePanel
                  key={kind}
                  kind={kind}
                  template={template}
                  onChange={setTemplate}
                  customised={edited.has(kind)}
                  onReset={() => setConfirm("message")}
                  renderedSubject={renderedSubject}
                />
              </>
            )}
          </div>

          <div className={cn("min-w-0 xl:block xl:flex-1", tab === "preview" ? "block" : "hidden")}>
            <Preview
              renderFor={renderFor}
              from={op?.name ?? ""}
              kindName={sel === "brand" ? t("preview.brandNote", { name: kindName }) : kindName}
              fileBase={`${kind}-email`}
              onSendTest={() => setTesting(true)}
              className="h-[max(32rem,75dvh)] xl:sticky xl:top-4 xl:h-[calc(100dvh-5.5rem)]"
            />
          </div>
        </div>

        </div>

        <div hidden={family !== "counterfoil"}>
          <CounterfoilFamily operatorName={op?.name ?? ""} defaultTo={staffQ.data?.email ?? ""} />
        </div>

        {family === "customer" && <SaveBar dirty={dirty} saving={saving} invalid={problems} onSave={save} onDiscard={() => setDraft(null)} />}
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        onConfirm={confirmReset}
        title={confirm === "brand" ? t("confirm.brandTitle") : t("confirm.title", { name: kindName })}
        message={confirm === "brand" ? t("confirm.brandBody") : t("confirm.body")}
        confirmLabel={t("confirm.action")}
      />
      <SendTestModal open={testing} onClose={() => setTesting(false)} defaultTo={staffQ.data?.email ?? ""} kindName={kindName} />
    </PageShell>
  );
}
