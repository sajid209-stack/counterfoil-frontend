import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Band, FeatureRow, PageHero, Points, Related, SitePage } from "../../_components/page";
import { DemoButton } from "../../_components/DemoButton";
import { LinkButton, delay } from "../../_components/ui";
import { USE_CASES, solutionHref } from "../../_components/siteMap";
import { PLATFORM_LINKS, SOLUTIONS } from "../../_content/solutions";
import { ShotView } from "../../_content/shot";
import "../../_styles/solutions.css";

type Params = Promise<{ id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ id: u.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const u = USE_CASES.find((x) => x.id === id);
  if (!u) return {};
  return { title: `${u.name} — Counterfoil`, description: `${u.headline} ${SOLUTIONS[id]?.lead ?? ""}`.trim() };
}

export default async function SolutionPage({ params }: { params: Params }) {
  const { id } = await params;
  const u = USE_CASES.find((x) => x.id === id);
  const s = SOLUTIONS[id];
  if (!u || !s) notFound();

  const start = USE_CASES.findIndex((x) => x.id === id);
  const nextThree = [1, 2, 3].map((k) => USE_CASES[(start + k) % USE_CASES.length]);
  const platform = s.platform.map((k) => PLATFORM_LINKS[k as keyof typeof PLATFORM_LINKS]);
  const extra = [PLATFORM_LINKS.pay, PLATFORM_LINKS.analytics].filter((p) => !platform.includes(p));

  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Solutions", href: "/website/solutions" }, { label: u.name }]}
        eyebrow={u.name}
        title={u.headline}
        lead={s.lead}
        actions={
          <>
            <DemoButton />
            <LinkButton href="/website/pricing" variant="ghost">
              See pricing
            </LinkButton>
          </>
        }
        media={
          <div>
            <div className="cf-so-photo">
              {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
              <img src={u.photo} alt="" loading="eager" decoding="async" />
            </div>
            <p className="cf-so-credit">Photo: {u.credit}</p>
          </div>
        }
      />

      <Band label="What they sell" className="!pt-0">
        <h2 data-reveal className="cf-pg-h mb-10 max-w-[18ch]">
          What you sell, and how Counterfoil handles it.
        </h2>
        <ul className="cf-so-sell">
          {u.sells.map((what, i) => (
            <li key={what} data-reveal style={delay(i * 70)}>
              <p className="cf-so-sell-what">{what}</p>
              <p className="cf-body">{s.how[i]}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="raise" label="In the product">
        {s.rows.map((r, i) => (
          <FeatureRow key={r.title} title={r.title} body={r.body} points={r.points} flip={i % 2 === 1} media={<ShotView shot={r.shot} />} />
        ))}
      </Band>

      <Band label="Capabilities">
        <h2 data-reveal className="cf-pg-h mb-10 max-w-[20ch]">
          What it does for a venue like yours.
        </h2>
        <Points items={s.points} />
      </Band>

      <Band tone="raise" label="Keep exploring">
        <div className="cf-so-two">
          <Related
            title="Other venues"
            items={nextThree.map((x) => ({ title: x.name, desc: x.line, href: solutionHref(x.id) }))}
          />
          <Related title="The platform behind it" items={[...platform, ...extra].slice(0, 3)} />
        </div>
      </Band>
    </SitePage>
  );
}
