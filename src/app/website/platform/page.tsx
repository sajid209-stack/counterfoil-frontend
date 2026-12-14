import type { Metadata } from "next";
import { Band, PageHero, SitePage, SiteLink } from "../_components/page";
import { DemoButton } from "../_components/DemoButton";
import { Arrow, LinkButton } from "../_components/ui";
import { Browser, Still } from "../_components/media";
import { TiltOnScroll } from "../_components/motion";
import { PLATFORM, type MenuItem } from "../_components/siteMap";
import "../_styles/platform-pages.css";

export const metadata: Metadata = {
  title: "Platform — Counterfoil",
  description: "Sell, operate, distribute and grow: everything a venue needs for the visit, from the booking page to the gate to the report.",
};

/** The site map keeps an in-page anchor for the counter till; from here it is the home page's section. */
const hrefOf = (it: MenuItem) => (it.href?.startsWith("#") ? `/website${it.href}` : it.href);

function Item({ it }: { it: MenuItem }) {
  const href = hrefOf(it);
  const Icon = it.icon;
  const inner = (
    <>
      <span className="cf-pf2-item-title">
        <Icon aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-[var(--cf-accent-text)]" />
        {it.title}
        {it.status === "beta" && <span className="cf-pf2-tag cf-pf2-tag-beta">Beta</span>}
        {it.status === "upcoming" && <span className="cf-pf2-tag">Upcoming</span>}
      </span>
      <span className="cf-pf2-item-desc">{it.desc}</span>
      {href && (
        <span className="cf-pf2-item-end">
          <Arrow />
        </span>
      )}
    </>
  );
  if (href && it.status !== "upcoming") {
    return (
      <SiteLink href={href} className="cf-pf2-item">
        {inner}
      </SiteLink>
    );
  }
  return <div className="cf-pf2-item cf-pf2-item-soon">{inner}</div>;
}

export default function PlatformPage() {
  return (
    <SitePage>
      <PageHero
        crumbs={[{ label: "Platform" }]}
        eyebrow="Platform"
        title="One platform for the whole visit."
        lead="The booking page, the counter, the gate and the report all work from the same catalog and the same count of places. Some parts are live today, some are in beta and some are still to come, and each is marked."
        actions={
          <>
            <DemoButton />
            <LinkButton href="/website/pricing" variant="ghost">
              See pricing
            </LinkButton>
          </>
        }
        media={
          <TiltOnScroll>
            <Browser>
              <Still name="os-dashboard" eager alt="The Counterfoil OS dashboard: sales, places sold out of capacity, arrived out of sold and booked ahead, a sales chart and a feed of activity" />
            </Browser>
          </TiltOnScroll>
        }
      />

      {PLATFORM.map((g, i) => (
        <Band key={g.title} tone={i % 2 === 0 ? "bg" : "raise"} label={g.title}>
          <div className="cf-pf2-pillar">
            <div className="cf-pf2-pillar-copy">
              <h2 data-reveal className="cf-pg-h">
                {g.title}
              </h2>
              <p data-reveal style={{ ["--cf-delay" as string]: "70ms" }} className="cf-body mt-4">
                {g.blurb}
              </p>
            </div>
            <ul className="cf-pf2-items">
              {g.items.map((it, k) => (
                <li key={it.title} data-reveal style={{ ["--cf-delay" as string]: `${(k % 6) * 50}ms` }}>
                  <Item it={it} />
                </li>
              ))}
            </ul>
          </div>
        </Band>
      ))}
    </SitePage>
  );
}
