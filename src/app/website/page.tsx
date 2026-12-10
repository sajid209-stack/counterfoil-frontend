import { CursorRing, Perforation, RevealRoot, SmoothScroll, StackUnder } from "./_components/motion";
import { Container } from "./_components/ui";
import { Nav } from "./_components/Nav";
import { Footer } from "./_components/Footer";
import { Hero } from "./_sections/Hero";
import { BuiltFor } from "./_sections/BuiltFor";
import { Statement } from "./_sections/Statement";
import { DayTour } from "./_sections/DayTour";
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
 * The Counterfoil website, v10: dark, smooth, scroll-driven. Spec: docs/website-v10.md (v9, v8 for the base).
 * The product is only ever real: films and captures of the running app in
 * public/website/dark. No drawn UI, no invented customers or figures.
 */
export default function WebsitePage() {
  return (
    <div id="cf-root" className="cf-root">
      <RevealRoot rootId="cf-root" />
      <SmoothScroll rootId="cf-root" />
      <div aria-hidden className="cf-grain" />
      <CursorRing />
      <Nav />
      <main>
        <Hero />
        <BuiltFor />
        <Statement />
        <Container>
          <Perforation />
        </Container>
        <DayTour />
        <Surfaces />
        <Story />
        <Till />
        <Office />
        <Details />
        {/* Pricing and the questions slide up over Bangladesh like a new stub. */}
        <div className="relative">
          <StackUnder>
            <Bangladesh />
          </StackUnder>
          <div className="cf-stack-over">
            <Pricing />
            <Faq />
          </div>
        </div>
        <Container>
          <Perforation />
        </Container>
        <Close />
      </main>
      <Footer />
    </div>
  );
}
