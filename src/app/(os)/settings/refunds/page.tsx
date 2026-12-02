"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { PageShell, Tabs, tabPanelProps } from "@/components/ui";
import { SectionSkeleton } from "../_components/SettingsKit";
import { RulesTab } from "./_components/RulesTab";
import { SpotPermissions } from "./_components/SpotPermissions";

const TABS = ["rules", "refunds", "writeoffs"] as const;
type Tab = (typeof TABS)[number];
const TABS_ID = "refund-settings";

/**
 * Settings → Refunds & write-offs.
 *
 * Three tabs, kept in the URL (`?tab=`) so the Roles screen can link straight
 * to the one it means: the business's timing rules, and then — per person —
 * who may refund and who may write off on the spot, for which catalogs.
 */
export default function RefundsSettingsPage() {
  return (
    <Suspense fallback={<PageShell title="" description=""><SectionSkeleton /></PageShell>}>
      <RefundsSettings />
    </Suspense>
  );
}

function RefundsSettings() {
  const t = useTranslations("settings");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const asked = params.get("tab");
  const tab: Tab = (TABS as readonly string[]).includes(asked ?? "") ? (asked as Tab) : "rules";

  const go = (next: string) => {
    const p = new URLSearchParams(params.toString());
    if (next === "rules") p.delete("tab");
    else p.set("tab", next);
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <PageShell title={t("refunds.title")} description={t("refunds.description")}>
      <div className="flex flex-col gap-major">
        <Tabs
          id={TABS_ID}
          aria-label={t("refunds.tabsLabel")}
          value={tab}
          onChange={go}
          items={[
            { value: "rules", label: t("refunds.tabRules") },
            { value: "refunds", label: t("refunds.tabRefunds") },
            { value: "writeoffs", label: t("refunds.tabWriteOffs") },
          ]}
        />
        <div {...tabPanelProps(TABS_ID, tab)} className="outline-none">
          {tab === "rules" && <RulesTab />}
          {tab === "refunds" && <SpotPermissions action="refund" />}
          {tab === "writeoffs" && <SpotPermissions action="writeOff" />}
        </div>
      </div>
    </PageShell>
  );
}
