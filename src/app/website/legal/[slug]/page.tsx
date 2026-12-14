import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { Container } from "../../_components/ui";
import { Crumbs, Prose, Related, SitePage } from "../../_components/page";
import { POLICIES, POLICY_LABEL, POLICY_SLUGS, type Block } from "../../_content/legal";
import { Toc } from "./Toc";
import "../../_styles/company.css";
import "../../_styles/legal.css";

/* The policy text is counterfoil.app's own, structured but not reworded. */

type Params = { slug: string };

export function generateStaticParams() {
  return POLICY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) return {};
  return { title: `${policy.title} | Counterfoil`, description: `${policy.title} for the Counterfoil platform.` };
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

export default async function LegalPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  const others = POLICY_SLUGS.filter((s) => s !== slug).map((s) => ({ title: POLICY_LABEL[s], href: `/website/legal/${s}` }));

  return (
    <SitePage demo={false}>
      <header className="cf-lg-hero">
        <Container>
          <Crumbs items={[{ label: "Legal" }, { label: policy.title }]} />
          <h1 data-reveal className="cf-lg-title">
            {policy.title}
          </h1>
          {policy.updated && (
            <p data-reveal className="cf-lg-updated">
              Last updated {policy.updated}
            </p>
          )}
        </Container>
      </header>

      <Container>
        <div className="cf-lg-body">
          <Toc items={policy.sections.map((s) => ({ id: s.id, title: s.title }))} />
          <Prose className="cf-lg-prose">
            {policy.sections.map((s) => (
              <Fragment key={s.id}>
                <h2 id={s.id}>{s.title}</h2>
                <Blocks blocks={s.blocks} />
              </Fragment>
            ))}
          </Prose>
        </div>
      </Container>

      <Container className="cf-lg-more">
        <Related title="Other policies" items={others} />
      </Container>
    </SitePage>
  );
}
