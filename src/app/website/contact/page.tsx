import type { Metadata } from "next";
import { DemoButton } from "../_components/DemoButton";
import { Band, SiteLink, SitePage, PageHero } from "../_components/page";
import { Arrow, delay } from "../_components/ui";
import { CF } from "../_components/siteMap";
import "../_styles/company.css";
import { BangladeshText, IpText } from "../_components/notices";

export const metadata: Metadata = {
  title: "Contact | Counterfoil",
  description: "Talk to a real person: support, sales, partnerships and press, legal and security. Counterfoil's office address.",
};

/* Routes and offices are counterfoil.app/contact. The legal-entity paragraphs are shared with the footer (_components/notices.tsx). */
const ROUTES = [
  { title: "Help & support", body: "Stuck on something? Chat or email us, 24/7, real humans, fast answers.", label: "Contact support" },
  { title: "Sales", body: "Walking through Counterfoil on your real venue takes 30 minutes. Book a slot.", label: "Talk to sales", demo: true },
  { title: "Partnerships & press", body: "Integrations, partnerships, media. Drop us a line and we'll route you to the right person.", label: "Contact us" },
  { title: "Legal & security", body: "Legal questions, compliance docs, or a security disclosure, straight to the team that handles them.", label: "Legal inquiries" },
] as const;

const OFFICES = [
  { name: "North America HQ", lines: ["222 Broadway Floor 22", "New York, NY 10038, USA"] },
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

      <Band tone="raise" label="Office">
        <h2 data-reveal className="cf-pg-h mb-10">
          Our office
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
            <BangladeshText />
          </p>
          <p className="cf-co-fine">
            <IpText />
          </p>
        </div>
      </Band>
    </SitePage>
  );
}
