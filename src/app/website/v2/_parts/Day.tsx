import { Section, delay } from "../../_components/ui";
import { CountUp } from "../../_components/motion";
import { CalendarCard, ChartCard } from "../../_sections/Office";
import { Head } from "./Head";

const SOLD = 34;
const CAPACITY = 735;
const ARRIVED = 7;

/** One day at the demo museum. The calendar and the chart are the app's own components and both work here;
 *  the three cells under them draw the count they name, one mark per person. */
export function Day() {
  return (
    <Section id="office">
      <Head title="The whole day, on one screen." lead="Bookings, money and people, live, for every venue you run. Try it: drag across a court to book it." />
      <div className="cf-os-glass cf-v2-day">
        <div className="cf-os-pair grid gap-4 lg:grid-cols-12">
          <CalendarCard d={0} />
          <ChartCard d={80} />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div data-reveal className="cf-os-card">
            <p className="cf-v2-day-n">
              <CountUp value={SOLD} /> <small>of {CAPACITY} places sold</small>
            </p>
            <span aria-hidden className="cf-v2-fillbar">
              <i style={{ width: `${(SOLD / CAPACITY) * 100}%` }} />
            </span>
            <p className="cf-v2-day-c">See the empty hours while there is still time to sell them.</p>
          </div>
          <div data-reveal style={delay(80)} className="cf-os-card">
            <p className="cf-v2-day-n">
              <CountUp value={ARRIVED} /> <small>of {SOLD} guests in</small>
            </p>
            <span aria-hidden className="cf-v2-guests">
              {Array.from({ length: SOLD }, (_, i) => (
                <i key={i} data-in={i < ARRIVED ? "" : undefined} style={{ ["--i" as string]: i }} />
              ))}
            </span>
            <p className="cf-v2-day-c">Every scan at the gate lands here as it happens.</p>
          </div>
          <div data-reveal style={delay(160)} className="cf-os-card">
            <p className="cf-v2-day-n">
              <CountUp value={4} /> <small>waiting on a manager</small>
            </p>
            <span className="cf-v2-waiting">
              <span>2 refunds</span>
              <span>2 write-offs</span>
            </span>
            <p className="cf-v2-day-c">Staff ask, a manager answers, and the reason stays on the record.</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
