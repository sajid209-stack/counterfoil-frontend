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
import { Pocket } from "./_sections/Pocket";
import { GetGo } from "./_sections/GetGo";
import { Demo } from "./_sections/Demo";

/**
 * The Counterfoil website, v9: dark, smooth, scroll-driven. Spec: docs/website-v9.md (v8 for the base).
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
        <GetGo />
        <Office />
        <Pocket />
        <Details />
        <Bangladesh />
        <Pricing />
        <Demo />
        <Faq />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
