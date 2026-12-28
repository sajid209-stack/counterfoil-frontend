import { DemoButton } from "@/app/website/_components/DemoButton";
import { Onward } from "@/app/website/_components/Endings";
import { LinkButton } from "@/app/website/_components/ui";
import { PageHero, Part, Rows, Shot, SitePage } from "@/app/website/_components/page";
import { PLATFORM } from "@/app/website/_components/siteMap";
import { pageMeta } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/platform", "Platform", "Sell, operate, distribute and grow: everything a venue needs for the visit, from the storefront to the gate to the report.");

export default function PlatformPage() {
  return (
    <SitePage
      form="rows"
      hero={
        <PageHero
          title="One platform for the whole visit."
          lead="The storefront, the counter, the gate and the report work from the same catalog and the same count of places."
          note="Parts in beta or still to come are marked."
          actions={
            <>
              <DemoButton />
              <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
            </>
          }
          media={<Shot eager shot={{ kind: "browser", name: "os-dashboard", alt: "The Counterfoil OS dashboard: sales, places sold out of capacity, arrived out of sold and booked ahead, a sales chart and a feed of activity" }} />}
        />
      }
    >
      {PLATFORM.map((g) => (
        <Part key={g.title} title={g.title} lead={g.blurb}>
          <Rows items={g.items.map((i) => ({ title: i.title, body: i.desc, href: i.status === "upcoming" ? undefined : i.href, tag: i.status === "beta" ? "Beta" : i.status === "upcoming" ? "Upcoming" : undefined }))} />
        </Part>
      ))}
      <Onward title="Every part shares one count of what is left.">
        <DemoButton>See it with us</DemoButton>
        <LinkButton href="/website/solutions" variant="ghost">Find your kind of venue</LinkButton>
      </Onward>
    </SitePage>
  );
}
