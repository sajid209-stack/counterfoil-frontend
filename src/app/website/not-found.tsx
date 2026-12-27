import type { Metadata } from "next";
import { LinkButton } from "./_components/ui";
import { PageHero, SitePage } from "./_components/page";

export const metadata: Metadata = { title: { absolute: "Page not found | Counterfoil" } };

export default function NotFound() {
  return (
    <SitePage
      form="gate"
      demo={false}
      hero={
        <PageHero
          title="This page isn’t here."
          lead="The link may be old, or the address mistyped. These are good places to start."
          actions={
            <>
              <LinkButton href="/website">Home</LinkButton>
              <LinkButton href="/website/platform" variant="ghost">Platform</LinkButton>
              <LinkButton href="/website/pricing" variant="ghost">Pricing</LinkButton>
              <LinkButton href="/website/contact" variant="ghost">Contact</LinkButton>
            </>
          }
        />
      }
    />
  );
}
