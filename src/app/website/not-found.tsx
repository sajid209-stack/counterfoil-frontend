import type { Metadata } from "next";
import { Band, SitePage, PageHero } from "./_components/page";
import { LinkButton } from "./_components/ui";
import "./_styles/company.css";

export const metadata: Metadata = { title: "Page not found | Counterfoil" };

export default function NotFound() {
  return (
    <SitePage>
      <PageHero title="This page isn't here." lead="The link may be old, or the address mistyped. These are good places to start." />
      <Band label="Where to go">
        <nav aria-label="Pages" className="cf-co-nf">
          <LinkButton href="/website">Home</LinkButton>
          <LinkButton href="/website/platform" variant="ghost">
            Platform
          </LinkButton>
          <LinkButton href="/website/solutions" variant="ghost">
            Solutions
          </LinkButton>
          <LinkButton href="/website/pricing" variant="ghost">
            Pricing
          </LinkButton>
          <LinkButton href="/website/contact" variant="ghost">
            Contact
          </LinkButton>
        </nav>
      </Band>
    </SitePage>
  );
}
