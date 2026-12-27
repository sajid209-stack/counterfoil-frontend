import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { PageHero, Part, Rows, SitePage } from "@/app/website/_components/page";
import { Container } from "@/app/website/_components/ui";
import { POLICIES, POLICY_LABEL, POLICY_SLUGS, type Block } from "@/app/website/_content/legal";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { Toc } from "./Toc";

/* The policy text is counterfoil.app's own, structured but not reworded, and the same in both countries. */

type Params = { params: Promise<{ market: Market; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => POLICY_SLUGS.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, slug } = await params;
  const policy = POLICIES[slug];
  return policy ? metaFor(market, `/legal/${slug}`, policy.title, `${policy.title} for the Counterfoil platform.`) : {};
}

/** Inline markup in the source text: **bold** and <a href="https://...">label</a>. */
function inline(text: string): ReactNode {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|<a href="(https?:\/\/[^"]+)">(.+?)<\/a>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<strong key={k++}>{m[1]}</strong>);
    else
      out.push(
        <a key={k++} href={m[2]} target="_blank" rel="noopener noreferrer">
          {m[3]}
        </a>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        b.t === "h3" ? (
          <h3 key={i}>{b.text}</h3>
        ) : b.t === "p" ? (
          <p key={i}>{inline(b.text)}</p>
        ) : (
          <ul key={i}>
            {b.items.map((it, j) => (
              <li key={j}>{inline(it)}</li>
            ))}
          </ul>
        ),
      )}
    </>
  );
}

export default async function LegalPage({ params }: Params) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();
  return (
    <SitePage form="rows" demo={false} hero={<PageHero small title={policy.title} note={policy.updated && `Last updated ${policy.updated}`} />}>
      <Container>
        <div className="cf-in-policy">
          <Toc items={policy.sections.map((s) => ({ id: s.id, title: s.title }))} />
          <div className="cf-in-prose">
            {policy.sections.map((s) => (
              <Fragment key={s.id}>
                <h2 id={s.id}>{s.title}</h2>
                <Blocks blocks={s.blocks} />
              </Fragment>
            ))}
          </div>
        </div>
      </Container>
      <Part title="Other policies.">
        <Rows items={POLICY_SLUGS.filter((s) => s !== slug).map((s) => ({ title: POLICY_LABEL[s], href: `/website/legal/${s}` }))} />
      </Part>
    </SitePage>
  );
}
