import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeroPic } from "@/app/website/_components/Card";
import { PageHero, Rows, SiteLink, SitePage, Part } from "@/app/website/_components/page";
import { Arrow, Container } from "@/app/website/_components/ui";
import { BOILER, RELEASES, releasesFor } from "@/app/website/_content/press";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";

type Params = { params: Promise<{ market: Market; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = ({ params }: { params: { market: string } }) => releasesFor(params.market === "bd" ? "bd" : "us").map((r) => ({ slug: r.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, slug } = await params;
  const r = RELEASES.find((x) => x.slug === slug);
  return r ? metaFor(market, `/press/${slug}`, r.title, r.lead) : {};
}

export default async function ReleasePage({ params }: Params) {
  const { market, slug } = await params;
  const all = local(market, releasesFor(market)), r = all.find((x) => x.slug === slug);
  if (!r) notFound();
  return (
    <SitePage form="rush" hero={<PageHero media={<HeroPic name={r.art} note="Library photo." market={market} />} crumb={{ label: "Press and media", href: "/website/press" }} title={r.title} lead={r.lead} />}>
      <article className="cf-in-part">
        <Container>
          <div className="cf-release">
            <aside>
              <p>
                <time dateTime={r.iso}>{r.date}</time>
                <span>{r.kind} news</span>
              </p>
            </aside>
            <div className="cf-in-prose">
              {r.body.map((t) => <p key={t}>{t}</p>)}
              {r.quote && (
                <blockquote>
                  <p>“{r.quote.text}”</p>
                  <cite>{r.quote.who}</cite>
                </blockquote>
              )}
              {r.list && (
                <>
                  <h2>{r.list.title}</h2>
                  <ul>{r.list.items.map((t) => <li key={t}>{t}</li>)}</ul>
                </>
              )}
              <h2>About Counterfoil</h2>
              <p>{local(market, BOILER[1].text)}</p>
              <p className="cf-post-next">
                {r.more && (
                  <SiteLink href={r.more.href} className="cf-btn cf-btn-ghost">
                    {r.more.title}
                    <Arrow />
                  </SiteLink>
                )}
                <SiteLink href={r.source} className="cf-in-link">First published on counterfoil.app</SiteLink>
              </p>
            </div>
          </div>
        </Container>
      </article>
      <Part title="More news.">
        <Rows items={all.filter((x) => x.slug !== slug).slice(0, 3).map((x) => ({ title: x.title, body: x.date, href: `/website/press/${x.slug}` }))} />
      </Part>
    </SitePage>
  );
}
