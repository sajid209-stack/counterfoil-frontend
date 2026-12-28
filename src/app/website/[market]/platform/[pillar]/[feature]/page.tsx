import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton } from "@/app/website/_components/ui";
import { Facts, PageHero, Part, Shot, SitePage, type ShotSpec } from "@/app/website/_components/page";
import { NextPart } from "@/app/website/_components/Endings";
import { Walk } from "@/app/website/_components/Walk";
import { FEATURES, getFeature, type MediaSpec } from "@/app/website/_content/features";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";
import { Answers } from "@/app/website/_sections/Answers";
import { TryFeature } from "@/app/website/_try/features";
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

const SHOTS = Object.fromEntries(FEATURES.map((f) => [`/website/platform/${f.pillar}/${f.slug}`, shotOf(f.hero)]));

/** What the visitor can try on each page (_try/features.tsx). */
const TRY: Record<string, { title: string; lead: string }> = {
  "online-sales": { title: "Dress your page.", lead: "Pick a colour and choose what sells online. The page follows as you go." },
  payments: { title: "Split a payment.", lead: "Take part of it one way and the rest another. The order keeps count of what is owed." },
  memberships: { title: "Pause it, then renew it.", lead: "See what happens to the end date when a member takes a month off, or pays early." },
  "booking-ticketing": { title: "Fill a session.", lead: "Forty-eight places, sold from two sides and held for a group. One number keeps up." },
  "check-in": { title: "Let some of them in.", lead: "Parties rarely arrive together. Tap each guest as they come." },
  "access-control": { title: "Test a limit.", lead: "Choose who is signed in, then ask for a refund." },
  calendar: { title: "Move a booking.", lead: "Pick up the orange one and find it another lane or another time." },
  analytics: { title: "Find your busy hours.", lead: "Move across the week and read each hour." },
  promotions: { title: "Take money off, within reason.", lead: "Add an offer, a code and a discount by hand, and watch the receipt." },
};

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
      <Part title={TRY[feature].title} lead={TRY[feature].lead} over className="cf-try-part">
        <TryFeature id={feature} />
      </Part>
      <Walk label={`${f.name}: how it works`} steps={f.rows.filter((r) => r.media.still !== f.hero.still).map((r) => ({ title: r.title, body: r.body, points: r.points, shot: shotOf(r.media) }))} />
      {market === "us" && feature === "payments" && (
        <Part title="What lands in your bank." lead="Payments run on Stripe, in an account that belongs to you. You are the merchant of record, and sales settle directly to your bank." over>
          <Payout />
        </Part>
      )}
      <Part title={f.factsTitle} over>
        <Facts items={f.facts.map(({ title, body }) => ({ title, body }))} />
      </Part>
      <Answers items={f.faq} title="Good to know." />
      <NextPart href={`/website/platform/${pillar}/${feature}`} shots={SHOTS} />
    </SitePage>
  );
}
