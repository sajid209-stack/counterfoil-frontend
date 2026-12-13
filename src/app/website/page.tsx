import { RevealRoot, SmoothScroll } from "./_components/motion";
import { Nav } from "./_components/Nav";
import { Footer } from "./_components/Footer";
import { Hero } from "./_sections/Hero";
import { BuiltFor } from "./_sections/BuiltFor";
import { Statement } from "./_sections/Statement";
import { Surfaces } from "./_sections/Surfaces";
import { Story } from "./_sections/Story";
import { Till } from "./_sections/Till";
import { Office } from "./_sections/Office";
import { Details } from "./_sections/Details";
import { Bangladesh } from "./_sections/Bangladesh";
import { Pricing } from "./_sections/Pricing";
import { Faq } from "./_sections/Faq";
import { Close } from "./_sections/Close";
import { UseCases } from "./_sections/UseCases";
import { GetApp } from "./_sections/GetApp";

/**
 * The Counterfoil website, v15: the v9 look completed as a full site. Spec: docs/website-v15.md (v9 for motion).
 * The product is only ever real: films and captures of the running app in
 * public/website/dark. No drawn UI, no invented customers or figures.
 */
export default function WebsitePage() {
  return (
    <div id="cf-root" className="cf-root">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <div aria-hidden className="cf-grain" />
      <Nav />
      <main>
        <Hero />
        <BuiltFor />
        <Statement />
        <Surfaces />
        <Story />
        <Till />
        <Office />
        <UseCases />
        <Details />
        <Bangladesh />
        <Pricing />
        <GetApp />
        <Faq />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
