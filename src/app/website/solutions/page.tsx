import type { Metadata } from "next";
import Link from "next/link";
import { Band, PageHero, SitePage } from "../_components/page";
import { DemoButton } from "../_components/DemoButton";
import { Arrow, LinkButton, delay } from "../_components/ui";
import { USE_CASES, solutionHref } from "../_components/siteMap";
import "../_styles/solutions.css";

export const metadata: Metadata = {
  title: "Solutions — Counterfoil",
  description: "The venues Counterfoil runs: heritage sites, turfs, classes, tours, events, cinemas, play zones, spas and workshops.",
};

export default function SolutionsPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Solutions" }]}
        eyebrow="Solutions"
        title="Built for places that sell time."
        lead="Pick the kind of venue you run to see how Counterfoil handles what you sell, from the booking page to the gate."
        actions={
          <>
            <DemoButton />
            <LinkButton href="/website/pricing" variant="ghost">
              See pricing
            </LinkButton>
          </>
        }
      />
      <Band label="Venue kinds" className="!pt-0">
        <ul className="cf-so-mosaic">
          {USE_CASES.map((u, i) => (
            <li key={u.id} data-reveal style={delay((i % 2) * 80)}>
              <Link href={solutionHref(u.id)} className="cf-so-item">
                <div>
                  <div className="cf-so-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
                    <img src={u.photo} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                  </div>
                  <p className="cf-so-credit">Photo: {u.credit}</p>
                </div>
                <div>
                  <h2 className="cf-so-name">{u.name}</h2>
                  <p className="cf-so-line">{u.line}</p>
                  <ul className="cf-so-sells">
                    {u.sells.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <span className="cf-so-go">
                    How it works <Arrow />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Band>
    </SitePage>
  );
}
