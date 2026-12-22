"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Clapperboard, Compass, Flower2, Waves, KeyRound, Landmark, Ticket, Trophy } from "lucide-react";
import { Section, SectionHead, delay } from "../_components/ui";
import { Spotlight } from "../_components/motion";
import { USECASE_EVENT } from "../_components/siteMap";
import "../_styles/usecases.css";

/* Venues, not countries: every card is a kind of place that sells time. Copy says what the system handles, in plain words. */
const CASES: { id: string; title: string; body: string; Icon: ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { id: "museums", title: "Museums and heritage sites", body: "Timed entry, guided tours and group visits, with capacity for every session.", Icon: Landmark },
  { id: "courts", title: "Courts, pitches and turf", body: "Book by the hour with peak rates and shared fields that never double-book.", Icon: Trophy },
  { id: "tours", title: "Tours and experiences", body: "Departures, guides and seats, with the guest list at the gate.", Icon: Compass },
  { id: "spas", title: "Spas and salons", body: "The right therapist for the right time, with deposits and part payments.", Icon: Flower2 },
  { id: "cinemas", title: "Cinemas and theatres", body: "Showtimes, sections and seat maps, sold at the counter and online.", Icon: Clapperboard },
  { id: "attractions", title: "Attractions and play zones", body: "Day passes, memberships and re-entry, scanned at the gate.", Icon: Ticket },
  { id: "classes", title: "Pools, gyms and classes", body: "Terms, class packs and credits that count down as guests attend.", Icon: Waves },
  { id: "rooms", title: "Escape rooms and events", body: "Rooms by the slot, and events with their own ticket page.", Icon: KeyRound },
];

export function UseCases() {
  const [lit, setLit] = useState<string | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail?.id;
      if (!id) return;
      setLit(id);
      window.setTimeout(() => setLit(null), 2400);
    };
    window.addEventListener(USECASE_EVENT, on);
    return () => window.removeEventListener(USECASE_EVENT, on);
  }, []);

  return (
    <Section id="use-cases">
      <SectionHead eyebrow="Built for every venue" title="One system for any place that sells time." shine="sells time." lead="From museums to spas, the same calendar sells the session, checks guests in and closes the books." />
      <ul className="cf-uc-grid mt-14 md:mt-16">
        {CASES.map(({ id, title, body, Icon }, i) => (
          <li key={id} data-reveal style={delay((i % 4) * 70)} data-lit={lit === id ? "" : undefined} className="cf-uc">
            <Spotlight className="h-full rounded-[20px]">
              <div className="cf-uc-in">
                <span aria-hidden className="cf-uc-icon">
                  <Icon size={20} strokeWidth={1.6} />
                </span>
                <h3 className="cf-h3 mt-6">{title}</h3>
                <p className="cf-body mt-2 text-[15px]">{body}</p>
              </div>
            </Spotlight>
          </li>
        ))}
      </ul>
    </Section>
  );
}
