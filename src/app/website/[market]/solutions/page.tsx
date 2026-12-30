import { DemoButton } from "@/app/website/_components/DemoButton";
import { Onward } from "@/app/website/_components/Endings";
import { LinkButton } from "@/app/website/_components/ui";
import { PageHero, SiteLink, SitePage } from "@/app/website/_components/page";
import { Container, delay } from "@/app/website/_components/ui";
import { solutionHref, useCases as casesOf } from "@/app/website/_components/siteMap";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";
import { picture } from "../../_components/picture";

export const generateMetadata = pageMeta("/solutions", "Solutions", "The venues Counterfoil runs: heritage sites, turfs, classes, tours, events, cinemas, play zones, spas and workshops.");

export default async function SolutionsPage({ params }: InMarket) {
  const cases = casesOf((await params).market);
  return (
    <SitePage
      form="arena"
      hero={
        <PageHero
          title="Built for places that sell time."
          lead="Pick the kind of venue you run to see how Counterfoil handles what you sell, from the storefront to the gate."
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
        />
      }
    >
      <section aria-label="Kinds of venue" className="cf-in-part">
        <Container>
          <ul className="cf-in-venues">
            {cases.map((u, i) => (
              <li key={u.id} data-reveal style={delay((i % 3) * 80)}>
                <SiteLink href={solutionHref(u.id)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
                  <img {...picture(u.photo, "(min-width: 1024px) 60vw, 100vw")} alt="" loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                  <small>Photo: {u.credit}</small>
                  <div>
                    <h2>{u.name}</h2>
                    <p>{u.line}</p>
                    <ul>
                      <li>
                        {u.sells.map((s) => (
                          <span key={s}>{s}</span>
                        ))}
                      </li>
                    </ul>
                  </div>
                </SiteLink>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <Onward title="Do you run something we have not listed?">
        <DemoButton>Tell us what you sell</DemoButton>
        <LinkButton href="/website/platform" variant="ghost">See the platform</LinkButton>
      </Onward>
    </SitePage>
  );
}
