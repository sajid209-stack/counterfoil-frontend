import dynamic from "next/dynamic";
import { Section, delay } from "../../_components/ui";
import { CountUp } from "../../_components/motion";
import { ChartCard } from "../../_sections/Office";
import { Head } from "./Head";

/* The app's calendar is the heaviest thing on the page, so it arrives as its own file. */
const WeekCalendar = dynamic(() => import("./WeekCalendar").then((m) => m.WeekCalendar), { loading: () => <div className="cf-v2-cal cf-v2-cal-wait" /> });

const SOLD = 34;
const CAPACITY = 735;
const ARRIVED = 7;

/** The week, on the app's own calendar: drag to book, drag a booking to move it. Under it, one day at the demo museum. */
export function Day() {
  return (
    <Section id="office">
      <Head title="The whole week, on one screen." lead="Bookings, money and people, live, for every venue you run. Try it: pick any free time and book it." />
      <div className="cf-os-glass cf-v2-day">
        <WeekCalendar />
        <div className="cf-os-pair mt-4 grid gap-4 lg:grid-cols-12">
          <ChartCard d={0} />
          <div data-reveal style={delay(80)} className="cf-os-card cf-v2-now lg:col-span-5">
            <div>
              <p className="cf-v2-day-n">
                <CountUp value={SOLD} /> <small>of {CAPACITY} places sold</small>
              </p>
              <span aria-hidden className="cf-v2-fillbar">
                <i style={{ width: `${(SOLD / CAPACITY) * 100}%` }} />
              </span>
              <p className="cf-v2-day-c">See the empty hours while there is still time to sell them.</p>
            </div>
            <div>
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
            <div>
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
      </div>
    </Section>
  );
}
