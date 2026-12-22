import type { Metadata } from "next";
import { RevealRoot, SmoothScroll } from "../_components/motion";
import { Nav } from "../_components/Nav";
import { Footer } from "../_components/Footer";
import { UseCases } from "../_sections/UseCases";
import { Till } from "../_sections/Till";
import { Office } from "../_sections/Office";
import { Details } from "../_sections/Details";
import { Pricing } from "../_sections/Pricing";
import { Faq } from "../_sections/Faq";
import { Demo } from "../_sections/Demo";
import { Intro } from "./_parts/Intro";
import { Stream } from "./_parts/Stream";
import { Hero2 } from "./_parts/Hero2";
import { Chapter } from "./_parts/Chapter";
import "../_styles/v2.css";

export const metadata: Metadata = { title: { absolute: "Counterfoil: version 2" } };

/**
 * Counterfoil website, version 2. Same product, same real captures, same copy as v1; a different way of
 * moving through it: a ring that counts the page in and folds into the mark, one stream of ember light
 * running the length of the page with a node at every chapter, a glass window that leans toward the
 * pointer, and every block settling out of focus. v1 stays at /website.
 */
export default function WebsiteV2() {
  return (
    <div id="cf-root" className="cf-root cf-v2">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <div aria-hidden className="cf-grain" />
      <Intro />
      <Stream />
      <Nav />
      <main>
        <Hero2 />
        <Chapter n="01">
          <UseCases />
        </Chapter>
        <Chapter n="02">
          <Till />
        </Chapter>
        <Chapter n="03">
          <Office />
        </Chapter>
        <Chapter n="04">
          <Details />
        </Chapter>
        <Chapter n="05">
          <Pricing />
        </Chapter>
        <Chapter n="06">
          <Faq />
        </Chapter>
        <Chapter n="07">
          <Demo closing />
        </Chapter>
      </main>
      <Footer />
    </div>
  );
}
