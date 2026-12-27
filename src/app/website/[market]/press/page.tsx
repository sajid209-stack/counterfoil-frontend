import { LinkButton } from "@/app/website/_components/ui";
import { PageHero, Part, Rows, SiteLink, SitePage } from "@/app/website/_components/page";
import { CF } from "@/app/website/_components/siteMap";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/press", "Press and updates", "What Counterfoil is shipping and the milestones along the way, plus brand assets.");

/* Titles, categories and dates as on counterfoil.app/press. The items have no article pages. `bd`: news of the Bangladesh service only. */
const ITEMS = [
  { title: "Counterfoil and bKash: Seamless Integrated Payment Processing", kind: "Partnership", date: "June 6, 2025", bd: true },
  { title: "Storyland Picks Counterfoil to Streamline Activity Center Operations", kind: "Launch", date: "June 2, 2025" },
  { title: "Unveiling Version 2: A Major Leap Forward in Application Capabilities", kind: "Product update", date: "June 1, 2025" },
  { title: "50,000 Tickets Sold: Counterfoil's Milestone Achievement", kind: "Milestone", date: "April 12, 2025" },
  { title: "Counterfoil Launches at 3D Art Gallery", kind: "Launch", date: "November 27, 2024" },
];

export default async function PressPage({ params }: InMarket) {
  const { market } = await params;
  return (
    <SitePage
      form="theatre"
      demo={false}
      hero={
        <PageHero
          title="Press and updates."
          lead="What we're shipping, who we're working with, and the milestones along the way."
          actions={
            <>
              <LinkButton href="/website/brand">Get the brand assets</LinkButton>
              <SiteLink href={`${CF}/contact`} className="cf-btn cf-btn-ghost">
                Write to us
              </SiteLink>
            </>
          }
        />
      }
    >
      <Part title="What happened, and when.">
        <Rows items={ITEMS.filter((i) => market === "bd" || !i.bd).map((i) => ({ title: i.title, body: `${i.kind}, ${i.date}` }))} />
      </Part>
      <Part title="Using our name and logo.">
        <div data-reveal className="cf-in-prose">
          <p>All Counterfoil trademarks and copyrights are the sole property of Counterfoil, Inc. and may not be used without prior written permission. Any use must comply with the brand guidelines.</p>
          <p>When necessary, please use the following credit line: “Counterfoil is a registered trademark of Counterfoil, Inc. All rights reserved.”</p>
          <p>
            <SiteLink href="/website/brand">Read the brand guidelines</SiteLink>
          </p>
        </div>
      </Part>
    </SitePage>
  );
}
