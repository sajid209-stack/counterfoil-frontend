import { Clapperboard, Flower2, Frame, Landmark, Map, Trophy, Waves, Disc3, type LucideIcon } from "lucide-react";
import { Wrap } from "../_components/quiet";

/* v12: where Linear lists customer logos, Counterfoil lists the kinds of place
   it runs — honest (no invented customers) and quiet: grey, one line, no motion
   beyond the reveal. */
const VENUES: [LucideIcon, string][] = [
  [Landmark, "Museums"],
  [Trophy, "Turf and courts"],
  [Disc3, "Bowling"],
  [Flower2, "Spas"],
  [Clapperboard, "Cinemas"],
  [Map, "Guided tours"],
  [Waves, "Pools"],
  [Frame, "Exhibitions"],
];

export function BuiltFor() {
  return (
    <section aria-label="Built for" className="pt-20 md:pt-28">
      <Wrap>
        <div className="md:px-8">
          <p data-reveal className="text-[13px] text-[var(--cf-faint)]">
            Built for places that sell by the hour, the session and the day
          </p>
          <ul data-reveal className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:flex lg:flex-wrap lg:justify-between">
            {VENUES.map(([Icon, name]) => (
              <li key={name} className="flex items-center gap-2.5 text-[16px] font-[510] tracking-[-0.01em] text-[var(--cf-body)] transition-colors duration-300 hover:text-[var(--cf-fg)]">
                <Icon aria-hidden size={18} strokeWidth={1.5} className="shrink-0" />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </section>
  );
}
