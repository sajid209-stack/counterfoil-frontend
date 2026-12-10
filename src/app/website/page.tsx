import { RevealRoot, SmoothScroll } from "./_components/motion";
import { Nav } from "./_components/Nav";
import { Footer } from "./_components/Footer";
import { Hero } from "./_sections/Hero";
import { BuiltFor } from "./_sections/BuiltFor";
import { Sell } from "./_sections/Sell";
import { Gate } from "./_sections/Gate";
import { Day } from "./_sections/Day";
import { Bangladesh } from "./_sections/Bangladesh";
import { Pricing } from "./_sections/Pricing";
import { Faq } from "./_sections/Faq";
import { Close } from "./_sections/Close";

/**
 * The Counterfoil website, v12 "Quiet". Spec: docs/website-v12.md.
 * One grammar (Section > Panel > Cell, _components/quiet.tsx), Linear's neutral
 * ladder, colour only inside the product. Product UI is the app's own components
 * in its dark theme (_components/frag.tsx); no invented customers or figures.
 */
export default function WebsitePage() {
  return (
    <div id="cf-root" className="cf-root">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <BuiltFor />
        <Sell />
        <Gate />
        <Day />
        <Bangladesh />
        <Pricing />
        <Faq />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
