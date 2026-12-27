import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton } from "@/app/website/_components/ui";
import { Facts, PageHero, Part, Rows, Shot, SitePage, type ShotSpec } from "@/app/website/_components/page";
import { Walk } from "@/app/website/_components/Walk";
import { FEATURES, getFeature, type MediaSpec } from "@/app/website/_content/features";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";
import { Faq } from "@/app/website/_sections/Faq";
import { Payout } from "@/app/website/_sections/Payout";

type Params = { params: Promise<{ market: Market; pillar: string; feature: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => FEATURES.map((f) => ({ pillar: f.pillar, feature: f.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, pillar, feature } = await params;
  const f = getFeature(pillar, feature);
  return f ? metaFor(market, `/platform/${pillar}/${feature}`, f.name, f.description) : {};
}

const shotOf = (m: MediaSpec): ShotSpec => ({ kind: m.device, name: m.still, alt: m.alt });
/** The crowd stands behind the screen: a gate for the gate, a clock for the calendar, seats for the rest. */
const FORM = { "check-in": "gate", "access-control": "gate", calendar: "clock", analytics: "theatre", memberships: "arena", payments: "rush" } as const;

export default async function FeaturePage({ params }: Params) {
  const { market, pillar, feature } = await params;
  const found = getFeature(pillar, feature);
  if (!found) notFound();
  const f = local(market, found);
  return (
    <SitePage
      form={FORM[feature as keyof typeof FORM] ?? "rows"}
      hero={
        <PageHero
          crumb={{ label: "Platform", href: "/website/platform" }}
          title={f.h1}
          lead={f.lead}
          note={f.beta ? "In beta: ask us to switch it on for your venue." : undefined}
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
          media={<Shot eager shot={shotOf(f.hero)} />}
        />
      }
    >
      <Walk label={`${f.name}: how it works`} steps={f.rows.map((r) => ({ title: r.title, body: r.body, points: r.points, shot: shotOf(r.media) }))} />
      {market === "us" && feature === "payments" && (
        <Part title="What lands in your bank." lead="Payments run on Stripe, in an account that belongs to you. You are the merchant of record, and sales settle directly to your bank." over>
          <Payout />
        </Part>
      )}
      <Part title={f.factsTitle} over>
        <Facts items={f.facts.map(({ title, body }) => ({ title, body }))} />
      </Part>
      <Faq items={f.faq} title="Good to know." />
      <Part title="Works with.">
        <Rows items={f.related.map((r) => ({ title: r.title, body: r.desc, href: r.href }))} />
      </Part>
    </SitePage>
  );
}
