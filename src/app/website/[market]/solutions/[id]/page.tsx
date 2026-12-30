import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton, delay } from "@/app/website/_components/ui";
import { PageHero, Part, SiteLink, SitePage } from "@/app/website/_components/page";
import { Frames } from "@/app/website/_components/Frames";
import { OtherVenues } from "@/app/website/_components/Endings";
import { TryVenue } from "@/app/website/_try/venues";
import { USE_CASES, useCases as casesOf } from "@/app/website/_components/siteMap";
import { PLATFORM_LINKS, SOLUTIONS } from "@/app/website/_content/solutions";
import type { Shape } from "@/app/website/_home/Crowd";
import { metaFor } from "@/app/website/_market/meta";
import type { Market } from "@/app/website/_market/market";
import { local } from "@/app/website/_market/words";
import { picture } from "../../../_components/picture";

type Params = { params: Promise<{ market: Market; id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => USE_CASES.map((u) => ({ id: u.id }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { market, id } = await params;
  const u = USE_CASES.find((x) => x.id === id);
  return u ? metaFor(market, `/solutions/${id}`, u.name, `${u.headline} ${SOLUTIONS[id].lead}`) : {};
}

/** The crowd takes the venue's own shape: people round a pitch, at a gate, in seats, or by the clock. */
const FORM: Record<string, Shape> = { heritage: "gate", turf: "arena", classes: "rows", tours: "queue", events: "rush", cinema: "theatre", play: "rows", spa: "clock", workshops: "arena" };

/** What the visitor can try on each page (_try/venues.tsx). */
const TRY: Record<string, { title: string; lead: string }> = {
  heritage: { title: "Sell a family into eleven o'clock.", lead: "Forty places every hour. Pick a time and a ticket, and see what is left." },
  turf: { title: "One field, two sports.", lead: "Book football and watch cricket close for that hour." },
  classes: { title: "Ten classes, one code.", lead: "Scan the pack until it runs out, and see what the door says then." },
  tours: { title: "Give every departure a guide.", lead: "Two tours leave at ten. One person cannot lead both." },
  events: { title: "Stand at the gate.", lead: "Scan the line as it comes, groups, repeats and all." },
  cinema: { title: "Take your seats.", lead: "Pick them from the hall. Stalls and balcony each have their own price." },
  play: { title: "Price a lane.", lead: "Slide a booking across five o'clock and the evening rate starts where it should." },
  spa: { title: "Book the hour, hold it with a deposit.", lead: "Choose who, choose what, and see what is due now and on arrival." },
  workshops: { title: "How long does a pass last?", lead: "Pick one, then tap the day it starts." },
};

function PartLinks({ links }: { links: { title: string; href: string }[] }) {
  return (
    <span className="cf-part-links">
      {links.map((l) => (
        <SiteLink key={l.href} href={l.href} className="cf-in-link">{l.title}</SiteLink>
      ))}
    </span>
  );
}

export default async function SolutionPage({ params }: Params) {
  const { market, id } = await params;
  const cases = casesOf(market), at = cases.findIndex((x) => x.id === id);
  if (at < 0) notFound();
  const u = cases[at], s = local(market, SOLUTIONS[id]);
  return (
    <SitePage
      form={FORM[id]}
      hero={
        <PageHero
          crumb={{ label: "Solutions", href: "/website/solutions" }}
          title={u.headline}
          lead={s.lead}
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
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
      <Part title={TRY[id].title} lead={TRY[id].lead} over className="cf-try-part">
        <TryVenue id={id} />
        <ul className="cf-sells">
          {u.sells.map((title, i) => (
            <li key={title} data-reveal style={delay(i * 80)}>
              <h3>{title}</h3>
              <p>{s.how[i]}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="On the screens you would use." over>
        <Frames items={s.rows} />
      </Part>
      <Part title="The small print of a good day." lead={<PartLinks links={s.platform.map((k) => PLATFORM_LINKS[k as keyof typeof PLATFORM_LINKS])} />}>
        <dl className="cf-details">
          {s.points.map((p) => (
            <div key={p.title} data-reveal>
              <dt>{p.title}</dt>
              <dd>{p.body}</dd>
            </div>
          ))}
        </dl>
      </Part>
      <OtherVenues id={id} />
    </SitePage>
  );
}
