import type { Metadata } from "next";
import { DemoButton } from "../_components/DemoButton";
import { Band, SiteLink, SitePage, PageHero } from "../_components/page";
import { Arrow, delay } from "../_components/ui";
import { CF } from "../_components/siteMap";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "Contact | Counterfoil",
  description: "Talk to a real person: support, sales, partnerships and press, legal and security. Counterfoil office addresses.",
};

/* Routes, offices and the legal-entity paragraph are counterfoil.app/contact, unchanged. */
const ROUTES = [
  { title: "Help & support", body: "Stuck on something? Chat or email us, 24/7, real humans, fast answers.", label: "Contact support" },
  { title: "Sales", body: "Walking through Counterfoil on your real venue takes 30 minutes. Book a slot.", label: "Talk to sales", demo: true },
  { title: "Partnerships & press", body: "Integrations, partnerships, media. Drop us a line and we'll route you to the right person.", label: "Contact us" },
  { title: "Legal & security", body: "Legal questions, compliance docs, or a security disclosure, straight to the team that handles them.", label: "Legal inquiries" },
] as const;

const OFFICES = [
  { name: "North America HQ", lines: ["222 Broadway Floor 22", "New York, NY 10038, USA"] },
  { name: "Canada Office", lines: ["15 Greenview Ave Ste 120", "Toronto, ON M4B 1V6, Canada"] },
  { name: "Asia HQ", lines: ["36 Sonargaon Janapath Floor 3", "Uttara 12, Dhaka 1230, Bangladesh"] },
  { name: "Regional Sales Office", lines: ["18 Kemal Ataturk Ave Floor 8", "Banani, Dhaka 1212, Bangladesh"] },
];

export default function ContactPage() {
  return (
    <SitePage>
      <PageHero crumbs={[{ label: "Contact" }]} eyebrow="Contact" title="Talk to a real person." lead="Pick the route that fits. Each one goes to the team that handles it." />

      <Band label="Ways to reach us">
        <ul className="cf-co-list">
          {ROUTES.map((r, i) => (
            <li key={r.title} data-reveal style={delay(i * 60)} className="cf-co-row cf-co-route">
              <h2 className="cf-co-name">{r.title}</h2>
              <p className="cf-body">{r.body}</p>
              {"demo" in r ? (
                <DemoButton variant="ghost" arrow>
                  {r.label}
                </DemoButton>
              ) : (
                <SiteLink href={`${CF}/contact`} className="cf-btn cf-btn-ghost">
                  {r.label}
                  <Arrow />
                </SiteLink>
              )}
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="raise" label="Offices">
        <h2 data-reveal className="cf-pg-h mb-10">
          Our global offices
        </h2>
        <ul className="cf-co-list">
          {OFFICES.map((o, i) => (
            <li key={o.name} data-reveal style={delay(i * 60)} className="cf-co-row cf-co-city">
              <span className="cf-co-name">{o.name}</span>
              <address className="cf-co-addr">
                {o.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </li>
          ))}
        </ul>

        <div className="mt-16">
          <p className="cf-co-fine">
            For all operational and distribution activities within the People&apos;s Republic of Bangladesh, the Counterfoil platform is exclusively operated and managed by Ternary Ltd. is a company registered under the Companies Act (Act XVIII) of 1994 as a Company Limited by Liability with the Registrar of Joint Stock Companies, Bangladesh having Incorporation Number C-199910/2025, with its registered office located at 36 Sonargaon Janapath Floor 2, Sector 12, Uttara, Dhaka 1230, People&apos;s Republic of Bangladesh and is duly licensed for its operations and distribution activities under Dhaka North City Corporation Trade License Number TRAD/DNCC/033535/2024, holding Business Identification Number (BIN) 006988321-0102 with the National Board of Revenue, Bangladesh.
          </p>
          <p className="cf-co-fine">
            All intellectual property rights related to Counterfoil, including its platform and content, are the exclusive property of Counterfoil, Inc. Your use of Counterfoil in Bangladesh is governed by our comprehensive Terms of Service and Privacy Policy. Any disputes arising from operations within Bangladesh shall be subject to the exclusive jurisdiction of the courts of the People&apos;s Republic of Bangladesh.
          </p>
        </div>
      </Band>
    </SitePage>
  );
}
