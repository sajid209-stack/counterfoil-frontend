import type { Metadata } from "next";
import { RevealRoot, SmoothScroll } from "../_components/motion";
import { Nav } from "../_components/Nav";
import { Faq } from "../_sections/Faq";
import { Demo } from "../_sections/Demo";
import { Crowd } from "./_parts/Crowd";
import { Hero } from "./_parts/Hero";
import { Trust } from "./_parts/Trust";
import { Venues } from "./_parts/Venues";
import { Office } from "./_parts/Office";
import { Stub } from "./_parts/Stub";
import { GoRail } from "./_parts/GoRail";
import { Rails } from "./_parts/Rails";
import { Index } from "./_parts/Index";
import { Meter } from "./_parts/Meter";
import { Close } from "./_parts/Close";
import { Foot } from "./_parts/Foot";
import "../_styles/v2.css";
import "../_styles/v2-meter.css";

export const metadata: Metadata = { title: { absolute: "Counterfoil: version 2" } };

/**
 * Counterfoil website, version 2. Same product, same real captures and the same facts as v1, told over one
 * crowd of light, a point for every guest, that regroups down the page until the house is full. Spec: docs/website-v19.md.
 * v1 stays at /website.
 */
export default function WebsiteV2() {
  return (
    <div id="cf-root" className="cf-root cf-v2">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" glide />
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
