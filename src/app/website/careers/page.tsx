import type { Metadata } from "next";
import { Band, Points, SitePage, PageHero } from "../_components/page";
import { CF } from "../_components/siteMap";
import { CareersBoard, type Role } from "./CareersBoard";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "Careers | Counterfoil",
  description: "Open positions at Counterfoil, a small team in New York.",
};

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
    <SitePage>
      <PageHero
        crumbs={[{ label: "Careers" }]}
        eyebrow="Careers"
        title="Build the platform that runs the visit."
        lead="Counterfoil is a small team in New York, working with operators directly and building the software we wish they'd had a decade ago. If that sounds like your kind of work, look below."
      />

      <Band id="roles" label="Open positions">
        <h2 data-reveal className="cf-pg-h mb-10">
          Open positions
        </h2>
        <CareersBoard roles={ROLES} href={`${CF}/careers`} />
      </Band>

      <Band tone="raise" label="How we work">
        <h2 data-reveal className="cf-pg-h mb-10">
          How we work
        </h2>
        <Points
          items={[
            { title: "Shipping every week", body: "A small team in New York." },
            { title: "We work with operators directly", body: "Building the software we wish they'd had a decade ago." },
            { title: "Operator standards", body: "Fast, honest, and useful on the busiest day of the year." },
          ]}
        />
      </Band>
    </SitePage>
  );
}
