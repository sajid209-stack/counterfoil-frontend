import { Fragment } from "react";
import { Container, delay } from "../_components/ui";

const VENUES = [
  "Museums and heritage sites",
  "Turf and courts",
  "Bowling",
  "Spas and salons",
  "Cinemas",
  "Guided tours",
  "Pools and classes",
  "Exhibitions",
  "Escape rooms",
];
/** The second row starts elsewhere in the list so the two never line up. */
const VENUES_B = [...VENUES.slice(4), ...VENUES.slice(0, 4)];

function Row({ items, hidden }: { items: string[]; hidden: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((v) => (
        <Fragment key={v}>
          <li className="cf-venue whitespace-nowrap">{v}</li>
          <li aria-hidden className="cf-venue-sep px-7">
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden>
              <path d="M4 0 5 3 8 4 5 5 4 8 3 5 0 4 3 3Z" fill="currentColor" />
            </svg>
          </li>
        </Fragment>
      ))}
    </ul>
  );
}

/** Two rows of venue types drifting in opposite directions; both lean with the scroll. */
export function BuiltFor() {
  return (
    <section id="use-cases" aria-label="Built for" className="relative scroll-mt-24 pb-6 pt-10 md:pt-14">
      <Container>
        <p data-reveal className="cf-caption mb-8 text-center">
          Built for venues that sell by the hour, the session and the day
        </p>
      </Container>
      <div data-reveal style={delay(80)} className="flex flex-col gap-4">
        <div className="cf-skew">
          <div className="cf-marquee">
            <div className="cf-marquee-track">
              <Row items={VENUES} hidden={false} />
              <Row items={VENUES} hidden />
            </div>
          </div>
        </div>
        <div className="cf-skew" aria-hidden>
          <div className="cf-marquee">
            <div className="cf-marquee-track cf-marquee-reverse">
              <Row items={VENUES_B} hidden />
              <Row items={VENUES_B} hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
