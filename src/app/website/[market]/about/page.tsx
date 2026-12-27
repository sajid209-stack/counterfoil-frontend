import { DemoButton } from "@/app/website/_components/DemoButton";
import { LinkButton } from "@/app/website/_components/ui";
import { Facts, PageHero, Part, Rows, Shot, SitePage } from "@/app/website/_components/page";
import { ScrubText } from "@/app/website/_components/motion";
import { Container } from "@/app/website/_components/ui";
import { pageMeta } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/about", "About", "Counterfoil builds the software that runs the visit, from ticket sale to last guest out.");

/* Facts here come from counterfoil.app/about and /contact. Nothing else is claimed. */
export default function AboutPage() {
  return (
    <SitePage
      form="arena"
      hero={
        <PageHero
          title="We build the software that runs the visit."
          lead="Counterfoil is the operating system for the places people leave their houses for: adventure parks, museums, escape rooms, tours and farms."
          actions={
            <>
              <LinkButton href="/website/careers">See open roles</LinkButton>
              <DemoButton variant="ghost" />
            </>
          }
        />
      }
    >
      <section aria-label="What we build" className="cf-in-part">
        <Container>
          <ScrubText className="cf-in-big" text="Venues have been duct-taping tools together for a decade. We replace them with one platform, from the first ticket sold to the last guest out." />
          <div data-reveal className="cf-in-shot">
            <Shot shot={{ kind: "browser", name: "os-dashboard", alt: "The Counterfoil OS dashboard: today's revenue, capacity sold, arrivals and sessions." }} />
          </div>
        </Container>
      </section>
      <Part title="Held to an operator’s standards." over lead="Our customers run venues. What works for them on the busiest day of the year is what we ship.">
        <Facts
          items={[
            { title: "Fast", body: "A sale has to finish before the person behind it loses patience." },
            { title: "Honest", body: "One count of what is left, the same at the counter, online and at the gate." },
            { title: "Useful on the busy day", body: "Built with operators directly, and shipped every week." },
          ]}
        />
      </Part>
      <Part title="Where we work." lead="We started in New York in 2024.">
        <Rows items={[{ title: "New York", body: "Headquarters, 222 Broadway Floor 22, New York, NY 10038", href: "/website/contact" }]} />
      </Part>
    </SitePage>
  );
}
