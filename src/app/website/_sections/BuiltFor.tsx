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

export function BuiltFor() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {VENUES.map((v) => (
        <Fragment key={v}>
          <li className="whitespace-nowrap text-[17px] text-[var(--cf-body)]">{v}</li>
          <li aria-hidden className="px-6 text-[17px] text-[var(--cf-faint)]">
            ·
          </li>
        </Fragment>
      ))}
    </ul>
  );
  return (
    <section aria-label="Built for" className="relative pb-6 pt-8 md:pt-12">
      <Container>
        <p data-reveal className="cf-caption mb-6 text-center">
          Built for venues that sell by the hour, the session and the day
        </p>
      </Container>
      <div data-reveal style={delay(80)} className="cf-marquee">
        <div className="cf-marquee-track">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
