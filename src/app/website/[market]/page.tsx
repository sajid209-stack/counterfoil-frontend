import { RevealRoot, SmoothScroll } from "@/app/website/_components/motion";
import { Nav } from "@/app/website/_components/Nav";
import { Faq } from "@/app/website/_sections/Faq";
import { Demo } from "@/app/website/_sections/Demo";
import { Crowd } from "@/app/website/_home/Crowd";
import { Hero } from "@/app/website/_home/Hero";
import { Trust } from "@/app/website/_home/Trust";
import { Venues } from "@/app/website/_home/Venues";
import { Office } from "@/app/website/_home/Office";
import { Stub } from "@/app/website/_home/Stub";
import { GoRail } from "@/app/website/_home/GoRail";
import { Rails } from "@/app/website/_home/Rails";
import { Index } from "@/app/website/_home/Index";
import { Meter } from "@/app/website/_home/Meter";
import { Close } from "@/app/website/_home/Close";
import { Foot } from "@/app/website/_home/Foot";
import { pageMeta } from "@/app/website/_market/meta";
import "@/app/website/_styles/v2.css";
import "@/app/website/_styles/phone.css";

export const generateMetadata = pageMeta("", "One system for venues that sell time", "Tickets, sessions, courts and tours, sold at the counter and online, checked at the gate and counted once.");

/** The home page: the product's own screens over one crowd of light, a point for every guest, that regroups down the page
 *  until the house is full. Spec: docs/website-v19.md; the two countries: docs/website-v20.md. */
export default function Home() {
  return (
    <div id="cf-root" className="cf-root cf-v2">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <Crowd />
      <Nav />
      <main>
        <Hero />
        <Trust />
        <Venues />
        <Office />
        <Stub />
        <GoRail />
        <Rails />
        <Index />
        <Meter />
        <Faq />
        <Demo />
        <Close />
      </main>
      <Foot />
    </div>
  );
}
