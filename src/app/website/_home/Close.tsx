"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import { useLocal, useMoney, useMarket } from "../_market/client";
import { RATE } from "../_market/market";
import { Container, delay } from "../_components/ui";

/* Four bookings and prices from the demo venue. */
const KINDS_BD = [
  { kind: "Museum", item: "General Admission", when: "Any time today", price: 500, pic: "admission-1", by: "Mushfiqur Rahman Abir, CC BY-SA 4.0" },
  { kind: "Tour", item: "Heritage Walking Tour", when: "Today, 2:00 PM", price: 1200, pic: "gardentour-1", by: "Shmunmun, CC BY-SA 3.0" },
  { kind: "Cinema", item: "Evening Film, Stalls", when: "Tonight, 7:30 PM", price: 400, pic: "film-1", by: "Mojmir Churavy, CC0" },
  { kind: "Turf", item: "Football, one hour", when: "Today, 5:00 PM", price: 1500, pic: "turf-1", by: "Nguyendinh Deptrai, CC0" },
];
/* The same four in New York. Photos: public/demo/hudson/CREDITS.md. */
const US_PIC: Record<string, { pic: string; by: string }> = {
  Museum: { pic: "/demo/hudson/fort-1", by: "Dvortygirl, CC BY 2.0" },
  Tour: { pic: "/demo/hudson/house", by: "Mary McGuire, Mackinac Design, CC BY 2.0" },
  Turf: { pic: "/demo/hudson/field", by: "Collin Anderson, CC BY 2.0" },
};

/** The last thing on the page is the first thing you would do: name the venue and see its counter. The name goes with
 *  you to sign-up. */
export function Close() {
  const router = useRouter();
  const us = useMarket() === "us";
  const cash = useMoney();
  const taka = (n: number) => cash(us ? n / RATE : n);
  const kinds = useLocal(KINDS_BD);
  const KINDS = kinds.map((k, i) => ({ ...k, pic: `/demo/pages/${k.pic}`, ...(us ? US_PIC[KINDS_BD[i].kind] : null) }));
  const [on, setOn] = useState(0);
  const [name, setName] = useState("");
  const [n, setN] = useState(2);
  const venue = name.trim() || "Your venue";
  return (
    <section id="start" aria-labelledby="v2-start" className="cf-v2-close">
      <Container>
        <div className="cf-v2-close-in">
          <div className="cf-v2-close-copy">
            <h2 id="v2-start" data-reveal className="cf-display">
              Open your first counter today.
            </h2>
            <p data-reveal style={delay(90)} className="cf-lead">
              Pick what you run, give it a name, and start selling from the phone in your pocket.
            </p>
            <div data-reveal style={delay(170)}>
              <div role="group" aria-label="What you run" className="cf-v2-kinds">
                {KINDS.map((k, i) => (
                  <button key={k.kind} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
                    {k.kind}
                  </button>
                ))}
              </div>
              <form
                className="cf-v2-name"
                onSubmit={(e) => {
                  e.preventDefault();
                  router.push(name.trim() ? `/sign-up?business=${encodeURIComponent(name.trim())}` : "/sign-up");
                }}
              >
                <label htmlFor="v2-venue">What is it called?</label>
                <div>
                  <input id="v2-venue" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="organization" placeholder="Venue name" />
                  <button type="submit" className="cf-btn cf-btn-primary">
                    Start free
                  </button>
                </div>
              </form>
              <p className="cf-v2-close-note">{us ? "Free for 30 days." : "Free until you're ready."}</p>
            </div>
          </div>

          <div data-reveal style={delay(220)}>
            <div className="cf-v2-counter" role="group" aria-label={`Preview of a counter for ${venue}`}>
              <header>
                <span aria-hidden>{venue[0].toUpperCase()}</span>
                <div>
                  <b>{venue}</b>
                  <small>Main counter</small>
                </div>
              </header>
              <div className="cf-v2-counter-pic">
                {KINDS.map((k, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={k.pic} src={`${k.pic}.jpg`} alt="" loading="lazy" decoding="async" data-on={i === on ? "" : undefined} />
                ))}
                <p className="cf-v2-credit">Photo: {KINDS[on].by}</p>
              </div>
              <div className="cf-v2-counter-item">
                {KINDS.map((k, i) => (
                  <div key={k.kind} data-on={i === on ? "" : undefined} aria-hidden={i !== on}>
                    <h3>{k.item}</h3>
                    <small>
                      {k.when} · {taka(k.price)}
                    </small>
                  </div>
                ))}
              </div>
              <footer>
                <div>
                  <button type="button" aria-label="One fewer" disabled={n === 1} onClick={() => setN(n - 1)}>
                    <Minus aria-hidden size={18} />
                  </button>
                  <b aria-live="polite">{n}</b>
                  <button type="button" aria-label="One more" disabled={n === 9} onClick={() => setN(n + 1)}>
                    <Plus aria-hidden size={18} />
                  </button>
                </div>
                <span className="cf-v2-take">Take {taka(KINDS[on].price * n)}</span>
              </footer>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
