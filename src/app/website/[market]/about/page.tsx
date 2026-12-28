import { Onward } from "@/app/website/_components/Endings";
import { PageHero, Part, Shot, SitePage } from "@/app/website/_components/page";
import { ScrubText } from "@/app/website/_components/motion";
import { Container, LinkButton, delay } from "@/app/website/_components/ui";
import { pageMeta } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/about", "About", "Counterfoil builds the software that runs the visit, from ticket sale to last guest out.");

/* Facts here come from counterfoil.app/about, /contact and /press. Nothing else is claimed. */
const YEARS = [
  { when: "2024", what: "Counterfoil starts, with offices in New York, Toronto and Dhaka." },
  { when: "November 2024", what: "A 3D art gallery opens its doors on Counterfoil." },
  { when: "April 2025", what: "Operators sell their 50,000th ticket." },
  { when: "June 2025", what: "Version 2: a rebuilt point of sale, memberships and a new checkout." },
];
const VOWS = [
  { title: "Fast", body: "A sale has to finish before the person behind it loses patience." },
  { title: "Honest", body: "One count of what is left, the same at the counter, online and at the gate." },
  { title: "Useful on the busy day", body: "Built with operators directly, and shipped every week." },
];
const TEAM = [
  { name: "Shadman Shakib", role: "Co-Founder and CEO" },
  { name: "Sajid Islam", role: "Chief Revenue Officer, APAC" },
  { name: "Shakil Ahmed", role: "Chief Technology Officer" },
  { name: "Nahid Reza", role: "Founding Engineer" },
];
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
              <LinkButton href="/website/press" variant="ghost">Press and media</LinkButton>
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
      <section aria-label="So far" className="cf-in-part">
        <Container>
          <h2 data-reveal className="cf-h2">So far.</h2>
          <ol className="cf-years">
            {YEARS.map((y, i) => (
              <li key={y.when} data-reveal style={delay(i * 80)}>
                <small>{y.when}</small>
                <p>{y.what}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <Part title="Three things we hold ourselves to." lead="They come from the people who use it on the busiest day of the year.">
        <ul className="cf-vows">
          {VOWS.map((v) => (
            <li key={v.title} data-reveal>
              <b>{v.title}</b>
              <p>{v.body}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="The people." lead="A small group of operators and engineers across three time zones." over>
        <ul className="cf-people">
          {TEAM.map((t, i) => (
            <li key={t.name} data-reveal style={delay(i * 70)}>
              <span aria-hidden>{t.name.split(" ").map((w) => w[0]).join("")}</span>
              <b>{t.name}</b>
              <p>{t.role}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Onward title="New York, Toronto and Dhaka. Come and say hello.">
        <LinkButton href="/website/contact">Contact us</LinkButton>
        <LinkButton href="/website/careers" variant="ghost">See open roles</LinkButton>
      </Onward>
    </SitePage>
  );
}
