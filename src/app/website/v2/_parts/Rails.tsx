"use client";

import { useRef, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Container, LinkButton, delay } from "../../_components/ui";
import { Still } from "../../_components/media";
import { scrollToTarget } from "../../_components/motion";
import { Head } from "./Head";
import { clamp, reduced, smooth, stickyProgress, useGlide } from "./useScrollRaf";

/* One booking followed all the way: football at 6 PM, ৳1,500, 10% commission. */
const STOPS: { nav: string; car: string; title: string; body: string; view: ReactNode }[] = [
  { nav: "List", car: "Listed", title: "List what you like", body: "Pick a marketplace and what it may sell. Keep any slot back, or pause it all, whenever you want.", view: <Listing /> },
  { nav: "Sell", car: "Held", title: "They sell it, live", body: "Buyers see your real free slots and prices. The one they pick is held, so nobody else can take it.", view: <Buying /> },
  { nav: "Admit", car: "Booked", title: "It lands in your day", body: "The buyer gets a Counterfoil ticket on their phone. Your staff scan it like any other.", view: <Landing /> },
  { nav: "Get paid", car: "৳1,350 yours", title: "You get your share", body: "The marketplace takes the payment, keeps its commission and pays you. You confirm when it arrives.", view: <Paying /> },
];
const LAST = STOPS.length - 1;

/**
 * Counterfoil Rails. The crowd lays a railway (Crowd.tsx, `rails`) and one slot rides it past four stations while the section
 * holds still. `data-travel` tells the crowd how far the slot has come, so the tracks and the stations move as one world.
 * Below 1024px and with reduced motion the stations stand under each other on one line.
 */
export function Rails() {
  const wrap = useRef<HTMLElement>(null);
  const stops = useRef<(HTMLLIElement | null)[]>([]);
  const cars = useRef<(HTMLSpanElement | null)[]>([]);
  const navs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLOListElement>(null);

  useGlide(() => {
    if (innerWidth >= 1024) return reduced() ? 0 : stickyProgress(wrap.current);
    const r = list.current?.getBoundingClientRect();
    return r ? clamp((innerHeight * 0.6 - r.top) / r.height) : 0;
  }, (p) => {
    if (innerWidth < 1024 || reduced()) {
      list.current?.style.setProperty("--done", p.toFixed(4));
      stops.current.forEach((el) => el?.removeAttribute("style"));
      return;
    }
    const at = clamp(p * (LAST + 0.5) - 0.2, 0, LAST);
    const f = at - (Math.sin(at * Math.PI * 2) / (Math.PI * 2)) * 0.88;
    if (wrap.current) wrap.current.dataset.travel = f.toFixed(4);
    const gap = Math.min(innerWidth * 0.62, 940);
    const size = clamp((innerHeight * 0.7 - 236) / 352, 0.6, 1.32);
    stops.current.forEach((el, i) => {
      if (!el) return;
      const d = i - f, near = clamp(1 - Math.abs(d));
      el.style.transform = `translate3d(${d * gap}px, 0, 0)`;
      el.style.visibility = Math.abs(d) > 1.6 ? "hidden" : "visible";
      el.style.setProperty("--size", (size * (0.9 + 0.1 * near)).toFixed(4));
      el.style.setProperty("--veil", ((1 - near) * 0.72).toFixed(3));
      el.style.setProperty("--text", smooth(0.55, 0.95, near).toFixed(3));
      // What happens at the station happens as the slot pulls in, and stays done.
      el.style.setProperty("--k", smooth(-0.42, 0.06, -d).toFixed(3));
    });
    const on = Math.round(f);
    cars.current.forEach((el, i) => el?.toggleAttribute("data-on", i === on));
    navs.current.forEach((el, i) => (i === on ? el?.setAttribute("aria-current", "step") : el?.removeAttribute("aria-current")));
  }, 7);

  const go = (i: number) => {
    const r = wrap.current?.getBoundingClientRect();
    if (r) scrollToTarget(r.top + scrollY + ((i + 0.2) / (LAST + 0.5)) * (r.height - innerHeight));
  };

  return (
    <>
      <section ref={wrap} id="rails" data-travel="0" aria-labelledby="v2-rails" className="cf-v2-rails">
        <div className="cf-v2-rails-stage">
          <Container className="cf-v2-rails-top">
            <Head id="v2-rails" title="Let marketplaces sell your slots." lead="With Counterfoil Rails, they sell on their own site. The slots, tickets and books stay with you." />
            <div role="group" aria-label="Follow one booking" className="cf-v2-rails-nav">
              {STOPS.map((s, i) => (
                <button key={s.nav} ref={(el) => void (navs.current[i] = el)} type="button" onClick={() => go(i)}>
                  {s.nav}
                </button>
              ))}
            </div>
          </Container>
          <ol ref={list} className="cf-v2-rails-line">
            {STOPS.map((s, i) => (
              <li key={s.nav} ref={(el) => void (stops.current[i] = el)}>
                <div className="cf-v2-rails-view">{s.view}</div>
                <div className="cf-v2-rails-text">
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p aria-hidden className="cf-v2-rails-car">
            <b>Football, 6:00 PM</b>
            <span>
              {STOPS.map((s, i) => (
                <span key={s.car} ref={(el) => void (cars.current[i] = el)}>
                  {s.car}
                </span>
              ))}
            </span>
          </p>
        </div>
      </section>
      <Partners />
    </>
  );
}

/* ── the four stations ── */

function Listing() {
  return (
    <div className="cf-v2-rv" role="img" aria-label="A venue choosing what a marketplace may sell: football and badminton are listed, bowling is not, and the 8 PM slot is kept back">
      <p className="cf-v2-rv-h">What it may sell</p>
      {[["Football, one hour", "৳1,500", true], ["Badminton, one hour", "৳600", true], ["Bowling lane", "৳800", false]].map(([name, price, on], i) => (
        <div key={i} className="cf-v2-rv-row">
          <span>
            <b>{name}</b>
            <small>{price}</small>
          </span>
          <i className="cf-v2-rv-switch" data-on={on ? "" : undefined} />
        </div>
      ))}
      <div className="cf-v2-rv-slots">
        {["4 PM", "5 PM", "6 PM", "7 PM"].map((t) => (
          <span key={t} data-on={t === "6 PM" ? "" : undefined}>{t}</span>
        ))}
        <span data-off>8 PM, kept back</span>
      </div>
    </div>
  );
}

/** Someone else's site, so it is light: the one bright panel on the line. */
function Buying() {
  return (
    <div className="cf-v2-rv cf-v2-rv-site" role="img" aria-label="A marketplace's own website: a buyer picks football at 6 PM and pays ৳1,500 while the slot is held">
      <p className="cf-v2-rv-bar">
        <i /> <i /> <i />
        <span>A marketplace&apos;s own site</span>
      </p>
      <p className="cf-v2-rv-h">Football, one hour</p>
      <div className="cf-v2-rv-times">
        {["4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM"].map((t) => (
          <span key={t} data-on={t === "6:00 PM" ? "" : undefined}>{t}</span>
        ))}
      </div>
      <p className="cf-v2-rv-hold">
        <span>Held for you for 5 minutes</span>
        <i><i /></i>
      </p>
      <p className="cf-v2-rv-pay">Pay ৳1,500</p>
    </div>
  );
}

function Landing() {
  return (
    <div className="cf-v2-rv" role="img" aria-label="The venue's own day: the marketplace booking sits at 6 PM between the venue's other bookings">
      <p className="cf-v2-rv-h">
        Field A <small>Today</small>
      </p>
      <div className="cf-v2-rv-day">
        <small>5 PM</small>
        <span>Office league<em>Counter</em></span>
        <small>6 PM</small>
        <span data-new>
          Rahim Uddin<em>Marketplace</em>
        </span>
        <small>7 PM</small>
        <span>Dhanmondi FC<em>Online</em></span>
      </div>
      <p className="cf-v2-rv-ok">
        <Check aria-hidden size={18} strokeWidth={2.4} /> Paid. Ticket sent to the buyer.
      </p>
    </div>
  );
}

function Paying() {
  return (
    <div className="cf-v2-rv" role="img" aria-label="A ৳1,500 booking: ৳150 commission stays with the marketplace and ৳1,350 comes to the venue">
      <p className="cf-v2-rv-h">
        Buyer paid <small>৳1,500</small>
      </p>
      <div className="cf-v2-rv-split">
        <span />
        <span />
      </div>
      <div className="cf-v2-rv-sums">
        <p>
          <small>Yours</small>
          <strong>৳1,350</strong>
        </p>
        <p>
          <small>Their commission, 10%</small>
          <strong>৳150</strong>
        </p>
      </div>
      <p className="cf-v2-rv-ok">
        <Check aria-hidden size={18} strokeWidth={2.4} /> Payout received. You confirmed it.
      </p>
    </div>
  );
}

/* ── the other end of the line ── */

function Partners() {
  const box = useRef<HTMLDivElement>(null);
  useGlide(() => {
    const r = box.current?.getBoundingClientRect();
    return !r || reduced() ? 1 : clamp((innerHeight - r.top) / (innerHeight * 0.8));
  }, (p) => box.current?.style.setProperty("--p", p.toFixed(4)), 7);
  return (
    <section id="rails-partners" aria-labelledby="v2-partners" className="cf-v2-partners">
      <Container className="cf-v2-partners-in">
        <div>
          <Head id="v2-partners" title="Run a marketplace?" lead="Sell Counterfoil venues on your own site, through one API." />
          <ul data-reveal style={delay(150)}>
            <li>Live slots and prices from every venue listed with you</li>
            <li>One path from cart to payment to ticket</li>
            <li>What you owe each venue, always worked out</li>
            <li>Signed webhooks when an order changes</li>
          </ul>
          <div data-reveal style={delay(220)} className="cf-v2-partners-cta">
            <LinkButton href="/rails">See the Rails panel</LinkButton>
            <LinkButton href="/rails/developers/guide" variant="ghost">
              Integration guide
            </LinkButton>
          </div>
        </div>
        <div ref={box} className="cf-v2-partners-shot">
          <div>
            <Still name="rails-overview" alt="The Counterfoil Rails panel: sales, commission earned, credit left and what is owed to venues" />
          </div>
        </div>
      </Container>
    </section>
  );
}
