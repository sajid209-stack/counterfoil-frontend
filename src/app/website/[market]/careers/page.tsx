import { Onward } from "@/app/website/_components/Endings";
import { PageHero, Part, SiteLink, SitePage } from "@/app/website/_components/page";
import { CF } from "@/app/website/_components/siteMap";
import { Container, LinkButton, delay } from "@/app/website/_components/ui";
import { HIRING, ROLES } from "@/app/website/_content/careers";
import { pageMeta } from "@/app/website/_market/meta";
import { RoleList } from "./RoleList";

export const generateMetadata = pageMeta("/careers", "Careers", "Open roles at Counterfoil, how we work, and what happens after you write to us.");

const WEEK = [
  { day: "Monday", what: "Decide", body: "Read what venues told us over the weekend, their busiest days. Pick what matters this week." },
  { day: "Tuesday to Thursday", what: "Make", body: "Long quiet stretches, few meetings, and a call with an operator when a question needs one." },
  { day: "Friday", what: "Ship", body: "The week's work goes to venues before their weekend, and we watch how it does." },
];

export default function CareersPage() {
  return (
    <SitePage
      form="rush"
      hero={<PageHero title="Make the thing that runs the visit." lead="We are a small team with offices in New York, Toronto and Dhaka. What we build on Tuesday is often at a counter by Friday." actions={<LinkButton href="#roles">See {String(ROLES.length)} open roles</LinkButton>} />}
    >
      <section aria-label="A week here" className="cf-in-part">
        <Container>
          <h2 data-reveal className="cf-h2">A week here.</h2>
          <ol className="cf-week">
            {WEEK.map((w, i) => (
              <li key={w.day} data-reveal style={delay(i * 90)}>
                <small>{w.day}</small>
                <b>{w.what}</b>
                <p>{w.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <Part id="roles" title="Open roles." lead="Every role says where it is based." over>
        <RoleList roles={ROLES.map(({ slug, title, dept, place, kind, line }) => ({ slug, title, dept, place, kind, line }))} />
      </Part>
      <Part title="After you write to us.">
        <ol className="cf-hiring">
          {HIRING.map((h) => (
            <li key={h.title} data-reveal>
              <h3>{h.title}</h3>
              <p>{h.body}</p>
            </li>
          ))}
        </ol>
      </Part>
      <Onward title="Nothing that fits? Tell us what you would do here.">
        <SiteLink href={`${CF}/contact`} className="cf-btn cf-btn-primary">Write to us</SiteLink>
        <LinkButton href="/website/about" variant="ghost">Meet the company</LinkButton>
      </Onward>
    </SitePage>
  );
}
