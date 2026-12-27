import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton } from "@/app/website/_components/ui";
import { Facts, PageHero, Part, Rows, SitePage } from "@/app/website/_components/page";
import { Walk } from "@/app/website/_components/Walk";
import { USE_CASES, solutionHref, useCases as casesOf } from "@/app/website/_components/siteMap";
import { PLATFORM_LINKS, SOLUTIONS } from "@/app/website/_content/solutions";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";

type Params = { params: Promise<{ market: Market; id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => USE_CASES.map((u) => ({ id: u.id }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, id } = await params;
  const u = USE_CASES.find((x) => x.id === id);
  return u ? metaFor(market, `/solutions/${id}`, u.name, `${u.headline} ${SOLUTIONS[id].lead}`) : {};
}

export default async function SolutionPage({ params }: Params) {
  const { market, id } = await params;
  const cases = casesOf(market), at = cases.findIndex((x) => x.id === id);
  if (at < 0) notFound();
  const u = cases[at], s = local(market, SOLUTIONS[id]);
  const others = [1, 2, 3].map((k) => cases[(at + k) % cases.length]);
  return (
    <SitePage
      form="rows"
      hero={
        <PageHero
          crumb={{ label: "Solutions", href: "/website/solutions" }}
          title={u.headline}
          lead={s.lead}
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
          media={
            <div className="cf-in-photo">
              {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
              <img src={u.photo} alt="" decoding="async" />
              <small>Photo: {u.credit}</small>
            </div>
          }
        />
      }
    >
      <Part title="What you sell, and how it works.">
        <Rows items={u.sells.map((title, i) => ({ title, body: s.how[i] }))} />
      </Part>
      <Walk label="In the product" steps={s.rows} />
      <Part title="For a venue like yours." over>
        <Facts items={s.points} />
      </Part>
      <Part title="The parts behind it.">
        <Rows items={s.platform.map((k) => PLATFORM_LINKS[k as keyof typeof PLATFORM_LINKS]).map((p) => ({ title: p.title, body: p.desc, href: p.href }))} />
      </Part>
      <Part title="Other venues.">
        <Rows items={others.map((x) => ({ title: x.name, body: x.line, href: solutionHref(x.id) }))} />
      </Part>
    </SitePage>
  );
}
