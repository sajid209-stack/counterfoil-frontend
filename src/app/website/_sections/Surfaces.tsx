import { Heading, Section, delay } from "../_components/ui";
import { Still } from "../_components/media";
import { Spotlight } from "../_components/motion";

const COLUMNS = [
  {
    title: "Counterfoil OS",
    body: "The office. Catalog, calendar, orders, money and reports.",
    still: "os-dashboard",
    alt: "The Counterfoil OS dashboard, top left: today's revenue, bookings and arrivals",
    pos: "object-top",
    zoom: 1.5,
    origin: "60% 20%",
  },
  {
    title: "Counterfoil Go",
    body: "The till. Sell, scan and check guests in from any phone or tablet.",
    still: "go-sell",
    alt: "The Counterfoil Go till on a phone: the sell screen with bookable items",
    pos: "object-top",
    zoom: 1,
    origin: "50% 0%",
  },
  {
    title: "Storefront",
    body: "Your own booking page, with the same live availability.",
    still: "os-catalog",
    alt: "The Counterfoil catalog listing every bookable item",
    pos: "object-top",
    zoom: 1.6,
    origin: "45% 25%",
  },
];

export function Surfaces() {
  return (
    <Section id="product">
      <Heading
        eyebrow="The platform"
        title="One system for the office, the till and the web."
        lead="Set prices and capacity once. The counter, your storefront and every marketplace sell from the same calendar, so nothing is ever sold twice."
      />
      <div className="mt-14 grid gap-8 md:mt-16 md:grid-cols-3">
        {COLUMNS.map((c, i) => (
          <div key={c.title} data-reveal style={delay(i * 70)}>
            <Spotlight className="-m-3 rounded-2xl p-3">
              <div className="cf-hairline-top pt-6">
                <h3 className="cf-h3">{c.title}</h3>
                <p className="cf-body mt-2 min-h-[3.2rem]">{c.body}</p>
                <div className="mt-6 aspect-[4/3] overflow-hidden rounded-xl border border-[var(--cf-line-strong)] bg-[var(--cf-raise)]">
                  <div className="h-full w-full" style={{ transform: `scale(${c.zoom})`, transformOrigin: c.origin }}>
                    <Still name={c.still} alt={c.alt} className={c.pos} />
                  </div>
                </div>
              </div>
            </Spotlight>
          </div>
        ))}
      </div>
    </Section>
  );
}
