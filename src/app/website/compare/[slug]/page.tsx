import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Band, FeatureRow, PageHero, Related, SitePage } from "../../_components/page";
import { DemoButton } from "../../_components/DemoButton";
import { LinkButton } from "../../_components/ui";
import { COMPETITORS, MOVING, REASONS } from "../../_content/compare";
import { ShotView } from "../../_content/shot";
import "../../_styles/compare.css";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const c = COMPETITORS.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `Counterfoil vs ${c.name} — Counterfoil`,
    description: `Three reasons operators move from ${c.name} to Counterfoil, and what moving over looks like.`,
  };
}

export default async function ComparePage({ params }: { params: Params }) {
  const { slug } = await params;
  const c = COMPETITORS.find((x) => x.slug === slug);
  if (!c) notFound();
  const others = COMPETITORS.filter((x) => x.slug !== slug).slice(0, 3);

  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Compare", href: "/website/compare" }, { label: `vs ${c.name}` }]}
        eyebrow="Compare"
        title={`Counterfoil vs ${c.name}`}
        lead={`Three reasons operators move from ${c.name} to Counterfoil, and stay.`}
        actions={
          <>
            <DemoButton>Request a demo</DemoButton>
            <LinkButton href="/website/pricing" variant="ghost">
              See pricing
            </LinkButton>
          </>
        }
      />

      <Band label="Three reasons" className="!pt-0">
        {REASONS.map((r, i) => (
          <FeatureRow
            key={r.title}
            title={r.title}
            body={
              <>
                <p>{r.body(c.name)}</p>
                <p className="cf-cp-ours">{r.ours}</p>
              </>
            }
            points={r.points}
            flip={i % 2 === 1}
            media={<ShotView shot={r.shot} />}
          />
        ))}
        <p className="cf-caption mt-16 max-w-[70ch]">
          What is said about {c.name} here is Counterfoil&rsquo;s own published positioning, not a review. Check {c.name}&rsquo;s current terms for yourself.
        </p>
      </Band>

      <Band tone="raise" label="What moving over looks like">
        <h2 data-reveal className="cf-pg-h mb-10 max-w-[20ch]">
          What moving over looks like.
        </h2>
        <ol className="cf-cp-steps">
          {MOVING.map((s) => (
            <li key={s.title} data-reveal>
              <p className="cf-cp-step-title">{s.title}</p>
              <p className="cf-body">{s.body}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band label="Talk to sales">
        <div className="cf-cp-cta">
          <div>
            <h2 data-reveal className="cf-pg-h max-w-[22ch]">
              See Counterfoil and {c.name} side by side.
            </h2>
            <p data-reveal className="cf-body mt-4 max-w-[56ch]">
              A 30-minute walkthrough on your real venue. We&rsquo;ll show you exactly where the lines cross.
            </p>
          </div>
          <div data-reveal className="flex flex-wrap gap-3">
            <DemoButton>Talk to sales</DemoButton>
            <LinkButton href="/website/compare" variant="ghost">
              All comparisons
            </LinkButton>
          </div>
        </div>
      </Band>

      <Band tone="raise" label="Keep exploring">
        <Related
          title="Other comparisons"
          items={others.map((o) => ({ title: `Counterfoil vs ${o.name}`, href: `/website/compare/${o.slug}` }))}
        />
      </Band>
    </SitePage>
  );
}
