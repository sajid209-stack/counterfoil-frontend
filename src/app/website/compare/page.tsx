import type { Metadata } from "next";
import { Band, PageHero, Related, SitePage } from "../_components/page";
import { DemoButton } from "../_components/DemoButton";
import { LinkButton } from "../_components/ui";
import { COMPARE } from "../_components/siteMap";
import "../_styles/compare.css";

export const metadata: Metadata = {
  title: "Compare — Counterfoil",
  description: "Counterfoil beside FareHarbor, RocketRez, TripWorks, Bookeo, Resova and Xola: three reasons operators move, and what moving looks like.",
};

export default function CompareIndex() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Compare" }]}
        eyebrow="Compare"
        title="Counterfoil beside the tool you use now."
        lead="Pick the booking software you run today to see three reasons operators move to Counterfoil, and what moving over looks like."
        actions={
          <>
            <DemoButton />
            <LinkButton href="/website/pricing" variant="ghost">
              See pricing
            </LinkButton>
          </>
        }
      />
      <Band label="Comparisons" className="!pt-0">
        <Related title="Choose a comparison" items={COMPARE.map((c) => ({ title: `Counterfoil vs ${c.title}`, desc: c.desc, href: c.href! }))} />
      </Band>
    </SitePage>
  );
}
