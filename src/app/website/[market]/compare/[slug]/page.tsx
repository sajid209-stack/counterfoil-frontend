import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton } from "@/app/website/_components/ui";
import { PageHero, Part, Rows, SitePage } from "@/app/website/_components/page";
import { Walk } from "@/app/website/_components/Walk";
import { COMPARE_ROWS, COMPETITORS, COUNTERFOIL_ROW, MOVING, REASONS, SOURCES_READ, THEIR_BD_PAYMENTS } from "@/app/website/_content/compare";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";

type Params = { params: Promise<{ market: Market; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COMPETITORS.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, slug } = await params;
  const c = COMPETITORS.find((x) => x.slug === slug);
  return c ? metaFor(market, `/compare/${slug}`, `Counterfoil vs ${c.name}`, `Three reasons operators move from ${c.name} to Counterfoil, and what moving over looks like.`) : {};
}

export default async function ComparePage({ params }: Params) {
  const { market, slug } = await params;
  const c = COMPETITORS.find((x) => x.slug === slug);
  if (!c) notFound();
  const ours = local(market, COUNTERFOIL_ROW), others = COMPETITORS.filter((x) => x.slug !== slug);
  // What a rival's own site leaves out about Bangladesh says nothing to a venue in the United States.
  const rows = COMPARE_ROWS.filter((r) => market === "bd" || r.key !== "bdPayments");
  return (
    <SitePage
      form="queue"
      hero={
        <PageHero
          crumb={{ label: "Compare", href: "/website/compare" }}
          title={`Counterfoil vs ${c.name}`}
          lead={`Three reasons operators move from ${c.name} to Counterfoil, where ${c.name} is strong, and what moving over looks like.`}
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
        />
      }
    >
      <Walk label="Three reasons" steps={REASONS[market].map((r) => ({ title: r.title, body: `${r.body(c)} ${r.ours}`.trim(), points: r.points, shot: r.shot }))} />
      <Part title="Side by side." over>
        <div data-reveal className="cf-in-table cf-in-versus" role="region" aria-label={`Counterfoil and ${c.name}, side by side`} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Topic</span>
                </th>
                <th scope="col">Counterfoil</th>
                <th scope="col">{c.name}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.label}</th>
                  <td data-who="Counterfoil">{ours[r.key]}</td>
                  <td data-who={c.name}>{r.key === "bdPayments" ? THEIR_BD_PAYMENTS : c[r.key]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Where {c.name} is strong</th>
                <td />
                <td data-who={c.name}>{c.strong.map((s) => `${s.title}: ${s.body}`).join(" ")}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="cf-in-fine">
          Facts about {c.name} come from its own website, read {local(market, SOURCES_READ)}:{" "}
          {c.sources.map((s, i) => (
            <span key={s.href}>
              {i > 0 && ", "}
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </span>
          ))}
          . Plans change, so check their current terms.
        </p>
      </Part>
      <Part title="What moving over looks like." over>
        <ol className="cf-in-steps">
          {local(market, MOVING).map((s) => (
            <li key={s.title} data-reveal>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </Part>
      <Part title="Other comparisons.">
        <Rows items={others.map((o) => ({ title: o.name, body: o.desc, href: `/website/compare/${o.slug}` }))} />
      </Part>
    </SitePage>
  );
}
