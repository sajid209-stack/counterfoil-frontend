import type { Metadata } from "next";
import { DemoButton } from "../_components/DemoButton";
import { Band, SitePage, PageHero } from "../_components/page";
import { delay } from "../_components/ui";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "How venues run on Counterfoil | Counterfoil",
  description: "Milestones from venues running on Counterfoil. Full customer stories are being written.",
};

/* The milestones are the dated items on counterfoil.app/press. No customer stories are invented. */
const MILESTONES = [
  { date: "November 27, 2024", title: "Counterfoil launches at a 3D art gallery" },
  { date: "April 12, 2025", title: "50,000 tickets sold" },
  { date: "June 2, 2025", title: "Storyland picks Counterfoil to streamline its activity center operations" },
  { date: "June 6, 2025", title: "Counterfoil and bKash: integrated payment processing" },
];

export default function StoriesPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Customer stories" }]}
        eyebrow="Customer stories"
        title="How venues run on Counterfoil."
        lead="Field reports from teams running real operations on Counterfoil are on their way. Until they are written, here are the milestones we can point to."
        actions={<DemoButton />}
      />

      <Band label="Milestones">
        <h2 data-reveal className="cf-pg-h mb-12">
          Milestones so far
        </h2>
        <ol className="cf-co-timeline">
          {MILESTONES.map((m, i) => (
            <li key={m.title} data-reveal style={delay(i * 60)}>
              <time className="cf-co-date">{m.date}</time>
              <p className="cf-co-tl-title">{m.title}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Band tone="raise" label="What comes next">
        <div className="max-w-[640px]">
          <h2 data-reveal className="cf-pg-h">
            Stories are being written.
          </h2>
          <p data-reveal style={delay(70)} className="cf-body mt-4">
            Book a demo to see it on your venue, with your own sessions and ticket types.
          </p>
          <div data-reveal style={delay(140)} className="mt-8">
            <DemoButton arrow />
          </div>
        </div>
      </Band>
    </SitePage>
  );
}
