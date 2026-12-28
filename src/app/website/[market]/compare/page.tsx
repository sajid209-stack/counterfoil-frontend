import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton } from "@/app/website/_components/ui";
import { PageHero, SiteLink, SitePage } from "@/app/website/_components/page";
import { Arrow, Container } from "@/app/website/_components/ui";
import { WhatMoves } from "@/app/website/_components/Endings";
import { COMPARE } from "@/app/website/_components/siteMap";
import { pageMeta } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/compare", "Compare", "Counterfoil beside FareHarbor, RocketRez, TripWorks, Bookeo, Resova and Xola: how they differ, and what moving looks like.");

export default function CompareIndex() {
  return (
    <SitePage
      form="queue"
      hero={
        <PageHero
          title="Counterfoil beside the tool you use now."
          lead="Pick the booking software you run today to see how the two differ, and what moving over looks like."
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
        />
      }
    >
      <section aria-label="Comparisons" className="cf-in-part">
        <Container>
          <ul className="cf-in-names">
            {COMPARE.map((c) => (
              <li key={c.title} data-reveal>
                <SiteLink href={c.href!}>
                  <b>{c.title}</b>
                  <span>{c.desc}</span>
                  <Arrow />
                </SiteLink>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <WhatMoves />
    </SitePage>
  );
}
