import { DemoButton } from "@/app/website/_components/DemoButton";
import { BookTime } from "@/app/website/_sections/BookTime";
import { PageHero, Part, Rows, SiteLink, SitePage } from "@/app/website/_components/page";
import { BangladeshText, IpText } from "@/app/website/_components/notices";
import { CF } from "@/app/website/_components/siteMap";
import { pageMeta, type InMarket } from "@/app/website/_market/meta";

export const generateMetadata = pageMeta("/contact", "Contact", "Talk to a real person: support, sales, partnerships and press, legal and security. Counterfoil's office address.");

/* Routes and the New York office are counterfoil.app/contact; the Dhaka office is the registered one in _components/notices.tsx. */
const go = (label: string) => (
  <SiteLink href={`${CF}/contact`} className="cf-btn cf-btn-ghost">
    {label}
  </SiteLink>
);
const NEW_YORK = { title: "New York", body: "Counterfoil, Inc., 222 Broadway Floor 22, New York, NY 10038, USA" };
const DHAKA = { title: "Dhaka", body: "Ternary Limited, 36 Sonargaon Janapath Floor 2, Sector 12, Uttara, Dhaka 1230" };

export default async function ContactPage({ params }: InMarket) {
  const bd = (await params).market === "bd";
  return (
    <SitePage form="queue" hero={<PageHero title="Talk to a real person." lead="Pick the route that fits. Each one goes to the team that handles it." actions={<DemoButton>Book a 30-minute demo</DemoButton>} />}>
      <BookTime />
      <Part title="Who to write to.">
        <Rows
          items={[
            { title: "Help and support", body: "Stuck on something? Chat or email us, 24/7.", end: go("Get support") },
            { title: "Sales", body: "See Counterfoil set up like your venue, in 30 minutes.", end: <DemoButton variant="ghost">Book a demo</DemoButton> },
            { title: "Partnerships and press", body: "Integrations, partnerships and media. We'll route you to the right person.", end: go("Write to us") },
            { title: "Legal and security", body: "Legal questions, compliance documents, or a security disclosure.", end: go("Write to legal") },
          ]}
        />
      </Part>
      <Part title={bd ? "Our offices." : "Our office."}>
        <Rows items={bd ? [DHAKA, NEW_YORK] : [NEW_YORK]} />
        {bd && (
          <>
            <p className="cf-in-fine">
              <BangladeshText />
            </p>
            <p className="cf-in-fine">
              <IpText />
            </p>
          </>
        )}
      </Part>
    </SitePage>
  );
}
