import type { Metadata } from "next";
import { Band, Prose, SitePage, PageHero } from "../_components/page";
import { delay } from "../_components/ui";
import "../_styles/company.css";

export const metadata: Metadata = {
  title: "Press and updates | Counterfoil",
  description: "What Counterfoil is shipping, who it is partnering with, and the milestones along the way, plus brand assets.",
};

/* Titles, categories and dates exactly as on counterfoil.app/press. The items have no article pages. */
const ITEMS = [
  { title: "Counterfoil and bKash: Seamless Integrated Payment Processing", category: "Partnership", date: "June 6, 2025" },
  { title: "Storyland Picks Counterfoil to Streamline Activity Center Operations", category: "Launch", date: "June 2, 2025" },
  { title: "Unveiling Version 2: A Major Leap Forward in Application Capabilities", category: "Product Update", date: "June 1, 2025" },
  { title: "50,000 Tickets Sold: Counterfoil's Milestone Achievement", category: "Milestone", date: "April 12 2025" },
  { title: "Counterfoil Launches at 3D Art Gallery", category: "Launch", date: "November 27, 2024" },
];

/* The real files in public/. "-dark" variants are the white artwork, for dark backgrounds. */
const ASSETS = [
  { name: "Primary logo", on: "dark", src: "/logo-counterfoil-dark.png", file: "counterfoil-logo-for-dark.png", mark: false },
  { name: "Primary logo", on: "light", src: "/logo-counterfoil.png", file: "counterfoil-logo-for-light.png", mark: false },
  { name: "Icon mark", on: "dark", src: "/mark-plain-dark.png", file: "counterfoil-mark-for-dark.png", mark: true },
  { name: "Icon mark", on: "light", src: "/mark-plain.png", file: "counterfoil-mark-for-light.png", mark: true },
] as const;

export default function PressPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Press and updates" }]}
        title="Press and updates."
        lead="What we're shipping, who we're partnering with, and the milestones along the way."
      />

      <Band label="Updates">
        <ul className="cf-co-list">
          {ITEMS.map((it, i) => (
            <li key={it.title} data-reveal style={delay(i * 50)} className="cf-co-row cf-co-dated">
              <time className="cf-co-date">{it.date}</time>
              <span className="cf-co-name">{it.title}</span>
              <span className="cf-co-cat">{it.category}</span>
            </li>
          ))}
        </ul>
      </Band>

      <Band tone="raise" id="brand" label="Brand assets">
        <div className="max-w-[640px]">
          <h2 data-reveal className="cf-pg-h">
            Media and brand usage
          </h2>
          <p data-reveal style={delay(70)} className="cf-body mt-4">
            Please follow these guidelines when using our media and branding assets. Ensure that all materials are consistent with our brand identity and values.
          </p>
        </div>

        <div className="mt-14">
          <h3 data-reveal className="cf-co-name">
            Logos
          </h3>
          <p data-reveal className="cf-body mt-2 max-w-[560px]">
            Our official logos for various uses. Please do not alter colors, proportions, or add effects.
          </p>
          <ul className="cf-co-tiles mt-8">
            {ASSETS.map((a, i) => (
              <li key={a.file} data-reveal style={delay((i % 2) * 70)} className="cf-co-tile">
                <div className={`cf-co-tile-art cf-co-tile-art-${a.on}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the brand files are served as they are */}
                  <img src={a.src} alt={`Counterfoil ${a.name.toLowerCase()} for ${a.on} backgrounds`} className={a.mark ? "cf-co-mark" : undefined} />
                </div>
                <div className="cf-co-tile-meta">
                  <span className="cf-co-sub">
                    {a.name} ({a.on === "dark" ? "dark" : "light"} background)
                  </span>
                  <a href={a.src} download={a.file} className="cf-co-dl">
                    Download PNG<span className="sr-only">, {a.name.toLowerCase()} for {a.on} background</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-20 max-w-[720px]">
          <h3 data-reveal className="cf-co-name">
            Legal requirements
          </h3>
          <Prose className="mt-3">
            <p>All Counterfoil trademarks and copyrights are the sole property of Counterfoil, Inc. and may not be used without prior written permission. Any use must comply with these guidelines.</p>
            <p>When necessary, please use the following credit line: &lsquo;Counterfoil is a registered trademark of Counterfoil, Inc. All rights reserved.&rsquo;</p>
          </Prose>
        </div>
      </Band>
    </SitePage>
  );
}
