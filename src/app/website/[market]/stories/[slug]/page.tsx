import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { Onward } from "@/app/website/_components/Endings";
import { PageHero, SitePage } from "@/app/website/_components/page";
import { solutionHref, useCases as casesOf } from "@/app/website/_components/siteMap";
import { Container, LinkButton } from "@/app/website/_components/ui";
import { STORIES } from "@/app/website/_content/stories";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";
import { DayLine } from "../DayLine";
import { picture } from "../../../_components/picture";

type Params = { params: Promise<{ market: Market; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => STORIES.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, slug } = await params;
  const s = STORIES.find((x) => x.slug === slug);
  return s ? metaFor(market, `/stories/${slug}`, s.title, s.lead) : {};
}

export default async function StoryPage({ params }: Params) {
  const { market, slug } = await params;
  const s = local(market, STORIES).find((x) => x.slug === slug);
  if (!s) notFound();
  const u = casesOf(market).find((c) => c.id === s.solution)!;
  return (
    <SitePage
      form="clock"
      hero={
        <PageHero
          crumb={{ label: "Stories", href: "/website/stories" }}
          title={s.title}
          lead={s.lead}
          note={`${s.venue} is an example venue. Its people and figures are made up.`}
          media={
            <div className="cf-in-photo">
              {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
              <img {...picture(u.photo, "(min-width: 1024px) 60vw, 100vw")} alt="" decoding="async" />
              <small>Photo: {u.credit}</small>
            </div>
          }
        />
      }
    >
      <section aria-label="The day" className="cf-in-part">
        <Container>
          <DayLine hours={s.hours} />
        </Container>
      </section>
      <Onward title={s.close}>
        <DemoButton>Walk through it with us</DemoButton>
        <LinkButton href={solutionHref(u.id)} variant="ghost">{`See ${u.name.toLowerCase()}`}</LinkButton>
      </Onward>
    </SitePage>
  );
}
