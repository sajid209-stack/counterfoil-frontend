import type { Metadata } from "next";
import { Band, Points, SitePage, PageHero } from "../_components/page";
import { CF } from "../_components/siteMap";
import { CareersBoard, type Role } from "./CareersBoard";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "Careers | Counterfoil",
  description: "Open positions at Counterfoil, a small team across New York, Toronto and Dhaka.",
};

/* The ten open positions as listed on counterfoil.app/careers. */
const ROLES: Role[] = [
  { dept: "Engineering & Development", title: "Software Engineer", location: "Dhaka, Bangladesh" },
  { dept: "Engineering & Development", title: "Software Engineering Intern", location: "Dhaka, Bangladesh | Hybrid" },
  { dept: "Design & User Experience", title: "UI/UX Designer", location: "Dhaka, Bangladesh" },
  { dept: "Marketing & Sales", title: "Marketing Specialist", location: "Dhaka, Bangladesh" },
  { dept: "Marketing & Sales", title: "Business Development Representative", location: "Dhaka, Bangladesh" },
  { dept: "Marketing & Sales", title: "Sales Development Representative", location: "Dhaka, Bangladesh" },
  { dept: "Operations & Support", title: "Customer Success Representative", location: "Dhaka, Bangladesh" },
  { dept: "Operations & Support", title: "Technical Engineer", location: "Dhaka, Bangladesh" },
  { dept: "Human Resources & Administration", title: "Talent Acquisition & Retention Specialist", location: "Dhaka, Bangladesh" },
  { dept: "Human Resources & Administration", title: "Financial Planning & Analysis Specialist", location: "Dhaka, Bangladesh" },
];

export default function CareersPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Careers" }]}
        eyebrow="Careers"
        title="Build the platform that runs the visit."
        lead="Counterfoil is a small team across New York, Toronto and Dhaka, working with operators directly and building the software we wish they'd had a decade ago. If that sounds like your kind of work, look below."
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
            { title: "Shipping every week", body: "A small team across New York, Toronto and Dhaka." },
            { title: "We work with operators directly", body: "Building the software we wish they'd had a decade ago." },
            { title: "Operator standards", body: "Fast, honest, and useful on the busiest day of the year." },
          ]}
        />
      </Band>
    </SitePage>
  );
}
