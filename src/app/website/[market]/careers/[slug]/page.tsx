import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero, Part, Rows, SiteLink, SitePage } from "@/app/website/_components/page";
import { CF } from "@/app/website/_components/siteMap";
import { Container } from "@/app/website/_components/ui";
import { ROLES } from "@/app/website/_content/careers";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";

type Params = { params: Promise<{ market: Market; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ROLES.map((r) => ({ slug: r.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, slug } = await params;
  const r = ROLES.find((x) => x.slug === slug);
  return r ? metaFor(market, `/careers/${slug}`, r.title, `${r.line} ${r.place}. ${r.kind}.`) : {};
}

export default async function RolePage({ params }: Params) {
  const { slug } = await params;
  const at = ROLES.findIndex((x) => x.slug === slug), r = ROLES[at];
  if (!r) notFound();
  const apply = <SiteLink href={`${CF}/careers/${r.apply}`} className="cf-btn cf-btn-primary">Apply on counterfoil.app</SiteLink>;
  const near = [...ROLES.filter((x) => x.dept === r.dept && x !== r), ...ROLES.filter((x) => x.dept !== r.dept)].slice(0, 3);
  return (
    <SitePage form="queue" hero={<PageHero small crumb={{ label: "Careers", href: "/website/careers" }} title={r.title} lead={r.line} actions={apply} />}>
      <section aria-label="The role" className="cf-in-part">
        <Container>
          <div className="cf-release cf-role">
            <aside>
              <dl>
                <div><dt>Where</dt><dd>{r.place}</dd></div>
                <div><dt>Kind</dt><dd>{r.kind}</dd></div>
                <div><dt>Team</dt><dd>{r.dept}</dd></div>
              </dl>
            </aside>
            <div className="cf-in-prose">
              <h2>What you will do</h2>
              <ul>{r.do.map((t) => <li key={t}>{t}</li>)}</ul>
              <h2>What you bring</h2>
              <ul>{r.bring.map((t) => <li key={t}>{t}</li>)}</ul>
              <h2>How it starts</h2>
              <p>{r.first}</p>
              <p>If you can do most of this and want to learn the rest, write to us anyway.</p>
              <p className="cf-post-next">{apply}</p>
            </div>
          </div>
        </Container>
      </section>
      <Part title="Other roles.">
        <Rows items={near.map((x) => ({ title: x.title, body: `${x.dept}, ${x.place}`, href: `/website/careers/${x.slug}` }))} />
      </Part>
    </SitePage>
  );
}
