import { DemoButton } from "@/app/website/_components/DemoButton";
import { Onward } from "@/app/website/_components/Endings";
import { LinkButton } from "@/app/website/_components/ui";
import { Facts, PageHero, Part, SitePage } from "@/app/website/_components/page";
import { PRICING } from "@/app/website/_content/pricing";
import { metaFor, type InMarket } from "@/app/website/_market/meta";
import { Answers } from "@/app/website/_sections/Answers";
import { EventsOrMonthly } from "@/app/website/_sections/EventsOrMonthly";
import { PlanTable } from "@/app/website/_sections/PlanTable";
import { Payout } from "@/app/website/_sections/Payout";

export async function generateMetadata({ params }: InMarket) {
  const { market } = await params;
  return metaFor(market, "/pricing", "Pricing", PRICING[market].lead);
}

export default async function PricingPage({ params }: InMarket) {
  const { market } = await params;
  const p = PRICING[market];
  return (
    <SitePage form="theatre" hero={<PageHero small title={p.title} lead={p.lead} actions={<DemoButton />} />}>
      <PlanTable groups={p.groups} note={p.note} extra={market === "bd" ? { name: "Events", price: "6%", what: "of ticket revenue" } : undefined} />
      {market === "us" ? (
        <Part title="What lands in your bank." lead="Payments run on Stripe, in an account that belongs to you. Try a sale." over>
          <Payout />
        </Part>
      ) : (
        <Part title="Running events? Do the sum." lead="The Events plan has nothing monthly and takes a share of ticket revenue. Slide to see when a flat plan costs less." over>
          <EventsOrMonthly />
        </Part>
      )}
      <Part title="In every plan." over>
        <Facts items={p.included} />
      </Part>
      <Answers items={p.faq} title="Before you pick." />
      <Onward title="Not sure which one? Tell us how you sell.">
        <DemoButton>Talk it through</DemoButton>
        <LinkButton href="/sign-up" variant="ghost">Start free</LinkButton>
      </Onward>
    </SitePage>
  );
}
