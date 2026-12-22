import type { Metadata } from "next";
import { RevealRoot, SmoothScroll } from "../_components/motion";
import { Nav } from "../_components/Nav";
import { Footer } from "../_components/Footer";
import { Faq } from "../_sections/Faq";
import { Demo } from "../_sections/Demo";
import { Strands } from "./_parts/Strands";
import { Hero } from "./_parts/Hero";
import { Venues } from "./_parts/Venues";
import { Day } from "./_parts/Day";
import { Stub } from "./_parts/Stub";
import { GoRail } from "./_parts/GoRail";
import { Index } from "./_parts/Index";
import { Meter } from "./_parts/Meter";
import { Close } from "./_parts/Close";
import "../_styles/v2.css";
import "../_styles/v2-meter.css";

export const metadata: Metadata = { title: { absolute: "Counterfoil: version 2" } };

/**
 * Counterfoil website, version 2. Same product, same real captures and the same facts as v1, told along one bundle
 * of light: sharp where you look, soft behind what you read, a ring where you decide. Spec: docs/website-v19.md.
 * v1 stays at /website.
 */
export default function WebsiteV2() {
  return (
    <div id="cf-root" className="cf-root cf-v2">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <Strands />
      <Nav />
      <main>
        <Hero />
        <Venues />
        <Day />
        <Stub />
        <GoRail />
        <Index />
        <Meter />
        <Faq />
        <Demo />
        <Close />
      </main>
      <Footer band={false} />
    </div>
  );
}
