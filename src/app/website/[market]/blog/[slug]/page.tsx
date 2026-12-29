import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, HeroPic, Pic, creditFor } from "@/app/website/_components/Card";
import { PageHero, SiteLink, SitePage } from "@/app/website/_components/page";
import { PackSum, SlotSum } from "@/app/website/_components/PostTools";
import { Arrow, Container } from "@/app/website/_components/ui";
import { POSTS, type Block } from "@/app/website/_content/blog";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";
import { Toc } from "../../legal/[slug]/Toc";

type Params = { params: Promise<{ market: Market; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  return p ? metaFor(market, `/blog/${slug}`, p.title, p.lead) : {};
}

const id = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Piece({ b }: { b: Block }) {
  if ("h" in b) return <h2 id={id(b.h)}>{b.h}</h2>;
  if ("p" in b) return <p>{b.p}</p>;
  if ("say" in b) return <p className="cf-post-say">{b.say}</p>;
  if ("tool" in b) return b.tool === "slots" ? <SlotSum /> : <PackSum />;
  if ("list" in b) return <ul>{b.list.map((t) => <li key={t}>{t}</li>)}</ul>;
  const [head, ...rows] = b.table;
  return (
    <div className="cf-in-table" tabIndex={0} role="region" aria-label={head.filter(Boolean).join(", ")}>
      <table>
        <thead>
          <tr>{head.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>
          ))}
        </tbody>
      </table>
      {b.note && <p className="cf-in-fine">{b.note}</p>}
    </div>
  );
}

export default async function PostPage({ params }: Params) {
  const { market, slug } = await params;
  const posts = local(market, POSTS), at = POSTS.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const p = posts[at], heads = p.body.flatMap((b) => ("h" in b ? [{ id: id(b.h), title: b.h }] : []));
  const more = [1, 2, 3].map((k) => posts[(at + k) % posts.length]);
  return (
    <SitePage form="rows" hero={<PageHero media={<HeroPic name={p.cover} market={market} />} crumb={{ label: "Blog", href: "/website/blog" }} title={p.title} lead={p.lead} note={`${p.topic}, ${p.minutes} min read. By the Counterfoil team.`} />}>
      <article className="cf-in-part cf-post">
        <Container>
          <div className="cf-in-policy">
            <Toc items={heads} />
            <div className="cf-in-prose">
              {p.body.map((b, i) => <Piece key={i} b={b} />)}
              <p className="cf-post-next">
                <SiteLink href={p.next.href} className="cf-btn cf-btn-ghost">
                  {p.next.title}
                  <Arrow />
                </SiteLink>
              </p>
            </div>
          </div>
        </Container>
      </article>
      <section aria-label="Read next" className="cf-in-part">
        <Container>
          <h2 data-reveal className="cf-h2">Read next.</h2>
          <ul className="cf-cards" data-list>
            {more.map((m) => (
              <li key={m.slug}>
                <Card href={`/website/blog/${m.slug}`} pic={<Pic name={m.cover} market={market} />} kind={m.topic} meta={`${m.minutes} min read`} title={m.title} lead={m.lead} more="Read" />
              </li>
            ))}
          </ul>
          <p className="cf-in-fine">Photos: {creditFor(more.map((m) => m.cover))}. CC BY 2.0.</p>
        </Container>
      </section>
    </SitePage>
  );
}
