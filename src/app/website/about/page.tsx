import type { Metadata } from "next";
import { Browser, Still } from "../_components/media";
import { DemoButton } from "../_components/DemoButton";
import { Band, FeatureRow, Prose, SiteLink, SitePage, PageHero } from "../_components/page";
import { LinkButton, Arrow, delay } from "../_components/ui";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "About | Counterfoil",
  description: "Counterfoil builds the software that runs the visit, from ticket sale to last guest out.",
};

/* Facts here come from counterfoil.app/about and /contact. Nothing else is claimed. */
const CITIES = [
  { city: "New York", note: "North America HQ" },
  { city: "Toronto", note: "Canada office" },
  { city: "Dhaka", note: "Asia HQ, and a regional sales office in Banani" },
];

export default function AboutPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "About" }]}
        eyebrow="About"
        title="We build the software that runs the visit."
        lead="Counterfoil is the operating system for the experience economy: adventure parks, museums, escape rooms, tour operators, farms and every other venue people leave their houses for."
        actions={
          <>
            <DemoButton />
            <LinkButton href="/website/careers" variant="ghost" arrow>
              Careers
            </LinkButton>
          </>
        }
      />

      <Band label="What we build">
        <FeatureRow
          title="One platform for the whole visit."
          body={
            <Prose>
              <p>We replace the patchwork of tools operators have been duct-taping together for a decade with one platform that runs the visit, from ticket sale to last guest out.</p>
              <p>Our customers are operators, so we hold ourselves to operator standards: fast, honest, and useful on the busiest day of the year.</p>
            </Prose>
          }
          media={
            <Browser>
              <Still name="os-dashboard" alt="The Counterfoil OS dashboard: today's revenue, capacity sold, arrivals and sessions." />
            </Browser>
          }
        />
      </Band>

      <Band tone="raise" label="Where we work">
        <div className="cf-co-split">
          <div>
            <h2 data-reveal className="cf-pg-h">
              Where we work.
            </h2>
            <p data-reveal style={delay(80)} className="cf-body mt-4 max-w-[420px]">
              We started in 2024 from offices in New York, Toronto and Dhaka, and we ship every week.
            </p>
            <p data-reveal style={delay(140)} className="mt-6">
              <SiteLink href="/website/contact" className="cf-co-role-link">
                Office addresses <Arrow />
              </SiteLink>
            </p>
          </div>
          <ul className="cf-co-list">
            {CITIES.map((c, i) => (
              <li key={c.city} data-reveal style={delay(i * 70)} className="cf-co-row cf-co-city">
                <span className="cf-co-name">{c.city}</span>
                <span className="cf-co-sub">{c.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </Band>

    </SitePage>
  );
}
