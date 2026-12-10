import { DepthRoot, RevealRoot, SmoothScroll } from "./_components/motion";
import { Nav } from "./_components/Nav";
import { Footer } from "./_components/Footer";
import { Hero } from "./_sections/Hero";
import { BuiltFor } from "./_sections/BuiltFor";
import { Tear } from "./_sections/Tear";
import { Journey } from "./_sections/Journey";
import { Try } from "./_sections/Try";
import { Bangladesh } from "./_sections/Bangladesh";
import { Pricing } from "./_sections/Pricing";
import { Faq } from "./_sections/Faq";
import { Close } from "./_sections/Close";

/**
 * The Counterfoil website, v14 "One ticket's day": ink → paper → ink. Hero frame stands up, the Tear floods to
 * paper, the Journey walks one ticket through five stations, then the till you drive. Specs: docs/website-v12.md … v14.md.
 * One grammar (Section > Panel > Cell, _components/quiet.tsx), Linear's neutral
 * ladder, colour only inside the product. Product UI is the app's own components
 * in its dark theme (_components/frag.tsx); no invented customers or figures.
 */
export default function WebsitePage() {
  return (
    <div id="cf-root" className="cf-root">
      <RevealRoot rootId="cf-root" />
      <DepthRoot rootId="cf-root" />
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <BuiltFor />
        <Tear />
        <Journey />
        <Try />
        <Bangladesh />
        <Pricing />
        <Faq />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
