import { Clapperboard, Compass, Flower2, KeyRound, Landmark, Ticket, Trophy, Waves, type LucideIcon } from "lucide-react";
import { Container, delay } from "../../_components/ui";

const VENUES: { name: string; sells: string; Icon: LucideIcon }[] = [
  { name: "Museums", sells: "Timed entry", Icon: Landmark },
  { name: "Courts and turf", sells: "The hour", Icon: Trophy },
  { name: "Tours", sells: "Departures", Icon: Compass },
  { name: "Spas", sells: "Appointments", Icon: Flower2 },
  { name: "Cinemas", sells: "Seats", Icon: Clapperboard },
  { name: "Attractions", sells: "Day passes", Icon: Ticket },
  { name: "Pools and gyms", sells: "Class packs", Icon: Waves },
  { name: "Escape rooms", sells: "Rooms", Icon: KeyRound },
];

/** Eight kinds of venue on one line, and what each one sells. A light runs the line and calls at each. */
export function Venues() {
  return (
    <section id="use-cases" aria-labelledby="v2-venues" className="cf-v2-venues">
      <Container>
        <h2 id="v2-venues" data-quiet data-reveal className="cf-v2-venues-t">
          If it sells time, it runs here.
        </h2>
        <ul data-quiet>
          {VENUES.map(({ name, sells, Icon }, i) => (
            <li key={name} data-reveal style={{ ...delay(i * 60), ["--i" as string]: i }}>
              <span className="cf-v2-venue-i">
                <Icon aria-hidden size={20} strokeWidth={1.6} />
              </span>
              <b>{name}</b>
              <small>{sells}</small>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
