import { Card } from "@/app/website/_components/Card";
import { PageHero, Part, Rows, SitePage } from "@/app/website/_components/page";
import { Onward } from "@/app/website/_components/Endings";
import { useCases as casesOf } from "@/app/website/_components/siteMap";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { Container, LinkButton, delay } from "@/app/website/_components/ui";
import { RELEASES } from "@/app/website/_content/press";
import { STORIES } from "@/app/website/_content/stories";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";
import { local } from "@/app/website/_market/words";
import { picture } from "../../_components/picture";

export const generateMetadata = pageMeta("/stories", "Stories", "A holiday, a Saturday and an opening night, hour by hour, and news from venues running on Counterfoil.");

export default async function StoriesPage({ params }: InMarket) {
  const { market } = await params;
  const cases = casesOf(market), stories = local(market, STORIES);
  const real = local(market, RELEASES.filter((r) => r.kind === "Customer"));
  return (
    <SitePage form="clock" hero={<PageHero small title="One day at a time." lead="What a busy day looks like when the counter, the gate and the website share one count. Told by the hour, at example venues." />}>
      <section aria-label="Stories" className="cf-in-part">
        <Container>
          <ul className="cf-cards">
            {stories.map((s, i) => {
              const u = cases.find((c) => c.id === s.solution)!;
              return (
                <li key={s.slug} data-reveal style={delay(i * 90)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
                  <Card href={`/website/stories/${s.slug}`} pic={<img {...picture(u.photo, "(min-width: 1024px) 34vw, 100vw")} alt="" decoding="async" />} kind={s.kind} meta="Example venue" title={s.title} lead={s.lead} more="Follow the day" />
                </li>
              );
            })}
          </ul>
          <p className="cf-in-fine">Photos: {stories.map((s) => cases.find((c) => c.id === s.solution)!.credit).join("; ")}. The venues, people and figures in these stories are made up.</p>
        </Container>
      </section>
      <Part title="Venues in the news." lead="Announcements about real customers.">
        <Rows items={real.map((r) => ({ title: r.title, body: r.lead, href: `/website/press/${r.slug}` }))} />
      </Part>
      <Onward title="Already on Counterfoil? We would like to tell yours.">
        <LinkButton href="/website/contact">Write to us</LinkButton>
        <DemoButton variant="ghost">Not yet? Book a demo</DemoButton>
      </Onward>
    </SitePage>
  );
}
