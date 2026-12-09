import { RevealRoot } from "./_components/motion";
import { Nav } from "./_components/Nav";
import { Footer } from "./_components/Footer";
import { Hero } from "./_sections/Hero";
import { BuiltFor } from "./_sections/BuiltFor";
import { Surfaces } from "./_sections/Surfaces";
import { Story } from "./_sections/Story";
import { Till } from "./_sections/Till";
import { Office } from "./_sections/Office";
import { Details } from "./_sections/Details";
import { Bangladesh } from "./_sections/Bangladesh";
import { Pricing } from "./_sections/Pricing";
import { Faq } from "./_sections/Faq";
import { Close } from "./_sections/Close";

/**
 * The Counterfoil website, v8: dark, quiet, alive. Spec: docs/website-v8.md.
 * The product is only ever real: films and captures of the running app in
 * public/website/dark. No drawn UI, no invented customers or figures.
 */
export default function WebsitePage() {
  return (
    <div id="cf-root" className="cf-root">
      <RevealRoot rootId="cf-root" />
      <Nav />
      <main>
        <Hero />
        <BuiltFor />
        <Surfaces />
        <Story />
        <Till />
        <Office />
        <Details />
        <Bangladesh />
        <Pricing />
        <Faq />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
