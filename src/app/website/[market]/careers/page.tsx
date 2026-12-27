import { LinkButton } from "@/app/website/_components/ui";
import { Facts, PageHero, Part, SitePage } from "@/app/website/_components/page";
import { CF } from "@/app/website/_components/siteMap";
import { pageMeta } from "@/app/website/_market/meta";
import { CareersBoard, type Role } from "./CareersBoard";

export const generateMetadata = pageMeta("/careers", "Careers", "Open positions at Counterfoil, a small team in New York.");

/* The ten open positions as listed on counterfoil.app/careers. Locations are left
   off: the site names New York as the only office. */
const ROLES: Role[] = [
  { dept: "Engineering & Development", title: "Software Engineer" },
  { dept: "Engineering & Development", title: "Software Engineering Intern" },
  { dept: "Design & User Experience", title: "UI/UX Designer" },
  { dept: "Marketing & Sales", title: "Marketing Specialist" },
  { dept: "Marketing & Sales", title: "Business Development Representative" },
  { dept: "Marketing & Sales", title: "Sales Development Representative" },
  { dept: "Operations & Support", title: "Customer Success Representative" },
  { dept: "Operations & Support", title: "Technical Engineer" },
  { dept: "Human Resources & Administration", title: "Talent Acquisition & Retention Specialist" },
  { dept: "Human Resources & Administration", title: "Financial Planning & Analysis Specialist" },
];

export default function CareersPage() {
  return (
    <SitePage
      form="rush"
      demo={false}
      hero={
        <PageHero
          title="Build the platform that runs the visit."
          lead="A small team in New York, working with operators directly on the software we wish they'd had a decade ago."
          actions={<LinkButton href="#roles">See open roles</LinkButton>}
        />
      }
    >
      <Part title="How we work." over>
        <Facts
          items={[
            { title: "Ship every week", body: "A small team, and short distances between an idea and a venue using it." },
            { title: "Talk to operators", body: "The people who run the counter tell us what to build next." },
            { title: "Operator standards", body: "Fast, honest, and useful on the busiest day of the year." },
          ]}
        />
      </Part>
      <Part id="roles" title="Open roles." lead="Each one opens on our careers page, where you can apply.">
        <CareersBoard roles={ROLES} href={`${CF}/careers`} />
      </Part>
    </SitePage>
  );
}
