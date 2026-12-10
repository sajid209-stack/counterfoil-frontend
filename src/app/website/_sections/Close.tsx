import { Pill } from "../_components/quiet";

/** The close: Linear's big centred two lines, then two pills. Nothing else. */
export function Close() {
  return (
    <section id="close" aria-label="Start selling" className="px-5 pb-36 pt-24 text-center md:pb-48 md:pt-32">
      <h2 data-reveal className="cf-q-title cf-q-close mx-auto max-w-[900px]">
        <span className="cf-q-line">Sell your first ticket.</span>{" "}
        <span className="cf-q-line cf-q-tail">This afternoon.</span>
      </h2>
      <div data-reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Pill href="/sign-up">Start free</Pill>
        <Pill href="mailto:hello@counterfoil.app" variant="quiet">
          Talk to us
        </Pill>
      </div>
    </section>
  );
}
