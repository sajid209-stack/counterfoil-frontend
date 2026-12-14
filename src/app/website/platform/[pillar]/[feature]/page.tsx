import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Band, FeatureRow, PageHero, Points, Related, SitePage } from "../../../_components/page";
import { DemoButton } from "../../../_components/DemoButton";
import { LinkButton } from "../../../_components/ui";
import { Browser, Phone, Still } from "../../../_components/media";
import { PointerTilt, TiltOnScroll } from "../../../_components/motion";
import { FEATURES, getFeature, type MediaSpec } from "../../../_content/features";
import "../../../_styles/platform-pages.css";

type Params = { pillar: string; feature: string };

export function generateStaticParams(): Params[] {
  return FEATURES.map((f) => ({ pillar: f.pillar, feature: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { pillar, feature } = await params;
  const f = getFeature(pillar, feature);
  if (!f) return {};
  return { title: `${f.name} — Counterfoil`, description: f.description };
}

/** A real capture in a browser or phone frame. */
function Shot({ spec, eager = false }: { spec: MediaSpec; eager?: boolean }) {
  if (spec.device === "phone") {
    return (
      <div className="cf-pf2-phone">
        <Phone>
          <Still name={spec.still} alt={spec.alt} eager={eager} className={spec.fit} />
        </Phone>
      </div>
    );
  }
  if (spec.device === "paper") {
    return (
      <div className="cf-pf2-paper">
        <Still name={spec.still} alt={spec.alt} eager={eager} className="object-contain object-top" />
      </div>
    );
  }
  return (
    <Browser>
      <Still name={spec.still} alt={spec.alt} eager={eager} className={spec.fit} />
    </Browser>
  );
}

export default async function FeaturePage({ params }: { params: Promise<Params> }) {
  const { pillar, feature } = await params;
  const f = getFeature(pillar, feature);
  if (!f) notFound();

  const hero =
    f.hero.device === "phone" ? (
      <PointerTilt max={4}>
        <Shot spec={f.hero} eager />
      </PointerTilt>
    ) : (
      <TiltOnScroll>
        <Shot spec={f.hero} eager />
      </TiltOnScroll>
    );

  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Platform", href: "/website/platform" }, { label: f.name }]}
        eyebrow={f.beta ? `${f.pillarTitle} · Beta` : f.pillarTitle}
        title={f.h1}
        lead={f.lead}
        actions={
          <>
            <DemoButton />
            <LinkButton href="/website/pricing" variant="ghost">
              See pricing
            </LinkButton>
          </>
        }
        media={hero}
      />

      <Band label={`${f.name}: how it works`}>
        {f.rows.map((r, i) => (
          <FeatureRow key={r.title} title={r.title} body={r.body} points={r.points} flip={i % 2 === 1} media={<Shot spec={r.media} />} />
        ))}
      </Band>

      <Band tone="raise" label={f.factsTitle}>
        <h2 data-reveal className="cf-pg-h mb-10 max-w-[22ch]">
          {f.factsTitle}
        </h2>
        <Points items={f.facts.map((x) => ({ title: x.title, body: x.body, icon: <x.icon aria-hidden /> }))} />
      </Band>

      <Band label="Questions">
        <div className="cf-pf2-faq">
          <h2 data-reveal className="cf-pg-h">
            Questions
          </h2>
          <div className="cf-pf2-faq-list" data-reveal>
            {f.faq.map((item) => (
              <details key={item.q} className="cf-pf2-q">
                <summary>
                  <span>{item.q}</span>
                  <span aria-hidden className="cf-pf2-q-mark" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Band>

      <Band tone="raise" label="Related pages">
        <Related items={f.related} />
      </Band>
    </SitePage>
  );
}
