import { CursorRing, Perforation, RevealRoot, SmoothScroll, StackUnder } from "./_components/motion";
import { Container } from "./_components/ui";
import { Nav } from "./_components/Nav";
import { Footer } from "./_components/Footer";
import { Hero } from "./_sections/Hero";
import { BuiltFor } from "./_sections/BuiltFor";
import { Statement } from "./_sections/Statement";
import { DayTour } from "./_sections/DayTour";
import { Flow } from "./_sections/Flow";
import { Features } from "./_sections/Features";
import { Counter } from "./_sections/Counter";
import { Bangladesh } from "./_sections/Bangladesh";
import { Pricing } from "./_sections/Pricing";
import { Faq } from "./_sections/Faq";
import { Close } from "./_sections/Close";

/**
 * The Counterfoil website, v11: the product, live. Spec: docs/website-v11.md.
 * Product UI is rendered from the app's own components in its own dark theme
 * (see _components/frag.tsx); real captures appear only where a whole screen is
 * the point (the hero's base plane, the Day tour). No invented customers or figures.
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
        <Flow />
        <Features />
        <Counter />
        <DayTour />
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
