import { Card, Pic, creditFor } from "@/app/website/_components/Card";
import { Onward } from "@/app/website/_components/Endings";
import { PageHero, Part, SiteLink, SitePage } from "@/app/website/_components/page";
import { CF } from "@/app/website/_components/siteMap";
import { Container, LinkButton } from "@/app/website/_components/ui";
import { releasesFor } from "@/app/website/_content/press";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";
import { local } from "@/app/website/_market/words";
import { Boiler } from "./Boiler";

export const generateMetadata = pageMeta("/press", "Press and media", "News from Counterfoil, facts about the company, and logos to download.");

const FACTS = [
  ["Company", "Counterfoil, Inc."],
  ["Started", "2024"],
  ["Offices", "New York, Toronto and Dhaka"],
  ["Tickets sold", "More than 50,000 by April 2025"],
  ["What we make", "Counterfoil OS for the office, Counterfoil Go for the counter and the gate, and Counterfoil Rails for selling through others"],
];
const FILES = [
  { title: "All brand assets", kind: "ZIP", href: "/brand/counterfoil-brand-assets.zip" },
  { title: "Brand guidelines", kind: "PDF", href: "/brand/counterfoil-brand-guidelines.pdf" },
];

export default async function PressPage({ params }: InMarket) {
  const { market } = await params;
  const news = local(market, releasesFor(market)), [first, ...rest] = news;
  return (
    <SitePage form="rush" hero={<PageHero small title="Press and media." lead="News from Counterfoil, facts you can quote, and logos you can use." />}>
      <section aria-label="News" className="cf-in-part">
        <Container>
          <div data-reveal className="cf-card-lead" data-flip>
            <Card big href={`/website/press/${first.slug}`} pic={<Pic name={first.art} market={market} sizes="(min-width: 1024px) 60vw, 100vw" />} kind={first.kind} meta={<time dateTime={first.iso}>{first.date}</time>} title={first.title} lead={first.lead} more="Read the announcement" />
          </div>
          <ul className="cf-cards" data-list data-n={rest.length}>
            {rest.map((r) => (
              <li key={r.slug}>
                <Card href={`/website/press/${r.slug}`} pic={<Pic name={r.art} market={market} />} kind={r.kind} meta={<time dateTime={r.iso}>{r.date}</time>} title={r.title} lead={r.lead} more="Read" />
              </li>
            ))}
          </ul>
          <p className="cf-in-fine">Library photos, not the venues in the news: {creditFor(news.map((r) => r.art))}. CC BY 2.0.</p>
        </Container>
      </section>
      <Part title="The company, in facts.">
        <dl className="cf-factsheet">
          {FACTS.map(([k, v]) => (
            <div key={k} data-reveal>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Part>
      <Part title="About Counterfoil, ready to paste.">
        <Boiler />
      </Part>
      <Part title="Logos and guidelines.">
        <ul className="cf-files">
          {FILES.map((f) => (
            <li key={f.href} data-reveal>
              <a href={f.href} download>
                <b>{f.title}</b>
                <small>{f.kind}</small>
              </a>
            </li>
          ))}
        </ul>
        <p className="cf-in-fine">
          Counterfoil’s names and logos belong to Counterfoil, Inc. Please ask before using them, follow the <SiteLink href="/website/brand">brand guidelines</SiteLink>, and where a credit is needed use: “Counterfoil is a registered trademark of Counterfoil, Inc. All rights reserved.”
        </p>
      </Part>
      <Onward title="Writing about venues, tickets or us?">
        <SiteLink href={`${CF}/contact`} className="cf-btn cf-btn-primary">Write to the press team</SiteLink>
        <LinkButton href="/website/about" variant="ghost">About the company</LinkButton>
      </Onward>
    </SitePage>
  );
}
