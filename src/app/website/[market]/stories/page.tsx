import { DemoButton } from "@/app/website/_components/DemoButton";
import { PageHero, Part, SitePage } from "@/app/website/_components/page";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/stories", "Customer stories", "Milestones from venues running on Counterfoil. Full customer stories are being written.");

/* The milestones are the dated items on counterfoil.app/press. No customer stories are invented. */
const MILESTONES = [
  { date: "November 2024", title: "Launched at a 3D art gallery" },
  { date: "April 2025", title: "50,000 tickets sold" },
  { date: "June 2025", title: "Storyland picks Counterfoil for its activity center" },
  { date: "June 2025", title: "bKash payments built in", bd: true },
];

export default async function StoriesPage({ params }: InMarket) {
  const { market } = await params;
  return (
    <SitePage
      form="rows"
      hero={
        <PageHero
          title="How venues run on Counterfoil."
          lead="Field reports from teams running real operations are on their way. Until they are written, here is what we can point to."
          actions={<DemoButton />}
        />
      }
    >
      <Part title="So far." over>
        <ol className="cf-in-names cf-in-dates">
          {MILESTONES.filter((m) => market === "bd" || !m.bd).map((m) => (
            <li key={m.title} data-reveal>
              <time>{m.date}</time>
              <b>{m.title}</b>
            </li>
          ))}
        </ol>
      </Part>
    </SitePage>
  );
}
