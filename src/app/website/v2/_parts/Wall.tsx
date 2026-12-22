import type { ComponentType } from "react";
import { Clapperboard, Compass, Flower2, KeyRound, Landmark, Ticket, Trophy, Waves } from "lucide-react";
import { Section, SectionHead } from "../../_components/ui";

const CASES: { title: string; body: string; Icon: ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { title: "Museums and heritage sites", body: "Timed entry, tours and group visits.", Icon: Landmark },
  { title: "Courts, pitches and turf", body: "By the hour, with peak rates.", Icon: Trophy },
  { title: "Tours and experiences", body: "Departures, guides and seats.", Icon: Compass },
  { title: "Spas and salons", body: "The right therapist, with deposits.", Icon: Flower2 },
  { title: "Cinemas and theatres", body: "Showtimes, sections and seat maps.", Icon: Clapperboard },
  { title: "Attractions and play zones", body: "Day passes and re-entry.", Icon: Ticket },
  { title: "Pools, gyms and classes", body: "Terms, packs and credits.", Icon: Waves },
  { title: "Escape rooms and events", body: "Rooms by the slot, events by the ticket.", Icon: KeyRound },
];

function Rail({ items, reverse, hidden }: { items: typeof CASES; reverse?: boolean; hidden?: boolean }) {
  return (
    <div className="cf-v2-rail" data-reverse={reverse ? "" : undefined} aria-hidden={hidden || undefined}>
      {[0, 1].map((copy) => (
        <ul key={copy} className="cf-v2-rail-set" aria-hidden={copy === 1 || undefined}>
          {items.map(({ title, body, Icon }) => (
            <li key={title} className="cf-v2-venue">
              <span className="cf-v2-venue-icon">
                <Icon size={22} strokeWidth={1.6} />
              </span>
              <span>
                <b>{title}</b>
                <small>{body}</small>
              </span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** Eight kinds of venue on two rails running against each other. Pauses on hover. */
export function Wall() {
  return (
    <Section id="use-cases" bare className="!py-24 md:!py-36">
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <SectionHead eyebrow="Built for every venue" title="If it sells time, it runs here." shine="it runs here." lead="From museums to spas, one calendar sells the session, checks guests in and closes the books." />
      </div>
      <div className="cf-v2-rails mt-14 md:mt-20">
        <Rail items={CASES} />
        <Rail items={[...CASES.slice(4), ...CASES.slice(0, 4)]} reverse hidden />
      </div>
    </Section>
  );
}
