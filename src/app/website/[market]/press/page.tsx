import { Cover } from "@/app/website/_components/Cover";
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
  const [first, ...rest] = local(market, releasesFor(market));
  return (
    <SitePage form="rush" hero={<PageHero small title="Press and media." lead="News from Counterfoil, facts you can quote, and logos you can use." />}>
      <section aria-label="News" className="cf-in-part">
        <Container>
          <SiteLink href={`/website/press/${first.slug}`} className="cf-news-first">
            <span>
              <small>
                {first.kind}, <time dateTime={first.iso}>{first.date}</time>
              </small>
              <b>{first.title}</b>
              <em>{first.lead}</em>
            </span>
            <Cover kind={first.art} />
          </SiteLink>
          <ul className="cf-news">
            {rest.map((r) => (
              <li key={r.slug} data-reveal>
                <SiteLink href={`/website/press/${r.slug}`}>
                  <time dateTime={r.iso}>{r.date}</time>
                  <span>
                    <b>{r.title}</b>
                    <em>{r.lead}</em>
                  </span>
                  <Cover kind={r.art} />
                </SiteLink>
              </li>
            ))}
          </ul>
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
