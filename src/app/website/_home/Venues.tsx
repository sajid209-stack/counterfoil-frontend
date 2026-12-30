"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocal, useMarket } from "../_market/client";
import { useInView } from "../_components/motion";
import { Container, delay } from "../_components/ui";
import { drop, next, view, WRITE } from "../_components/frame";
import { damp, reduced } from "./useScrollRaf";
import { picture } from "../_components/picture";

/* What each one sells is a real product from the demo till, with its price there. Photos: public/demo/pages/CREDITS.md. */
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const VENUES_BD = [
  { id: "museums", name: "Museums", sells: "Timed entry", item: "General Admission", price: "৳500", by: "Tess Mattew, CC BY-SA 4.0", src: commons("Belarusian_textile_exhibition_13.04.2018_03.jpg") },
  { id: "courts", name: "Courts and turf", sells: "The hour", item: "Futsal, one hour", price: "৳1,500", by: "PattayaPatrol, CC BY-SA 4.0", src: commons("DFC_5331_A_late-night_match_at_Klet_Kaeo_a_player_in_red_sprints_toward_goal_as_defenders_close_in_under_the_floodlights.jpg") },
  { id: "tours", name: "Tours", sells: "Departures", item: "Heritage Walking Tour", price: "৳1,200", by: "Kingshuk Mondal, CC BY 4.0", src: commons("Tourist_Boat_in_Sundarbans,_West_Bengal,_India_01.jpg") },
  { id: "spas", name: "Spas", sells: "Appointments", item: "Deep Tissue Massage", price: "৳3,000", by: "Basile Morin, CC BY-SA 4.0", src: commons("Spa_massage_parlor_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg") },
  { id: "cinemas", name: "Cinemas", sells: "Seats", item: "Evening Film", price: "৳400", by: "JIP, CC BY-SA 4.0", src: commons("Auditorium_at_Gilda_on_an_afternoon_in_January_2025.jpg") },
  { id: "attractions", name: "Attractions", sells: "Day passes", item: "Day Pass Bundle", price: "৳1,000", by: "Mushfiqur Rahman Abir, CC BY-SA 4.0", src: commons("Lalbagh_Fork.jpg") },
  { id: "pools", name: "Pools", sells: "Courses", item: "Beginner Swim Course", price: "৳8,000", by: "WikiFix2007, CC BY-SA 4.0", src: commons("Melbourne_Sports_and_Aquatic_Centre.jpg") },
  { id: "studios", name: "Studios", sells: "Class packs", item: "10-Class Yoga Pack", price: "৳4,000", by: "Greatmats, CC BY-SA 4.0", src: commons("Platinum_Yoga.jpg") },
] as const;

/* Four of the eight show an American place. Photos: public/demo/hudson/CREDITS.md. */
const US_PHOTO: Record<string, { by: string; src: string }> = {
  museums: { by: "Christina Rutz, CC BY 2.0", src: "https://www.flickr.com/photos/paparutzi/3013634837" },
  courts: { by: "Ron Cogswell, CC BY 2.0", src: "https://www.flickr.com/photos/22711505@N05/13647044225" },
  tours: { by: "Steve, CC BY 2.0", src: "https://www.flickr.com/photos/philasilva/5992500220" },
  attractions: { by: "Dvortygirl, CC BY 2.0", src: "https://www.flickr.com/photos/dvortygirl/8312926361" },
};
const COUNT = VENUES_BD.length;

const GAP = 8;
const STAY = 4200;

/**
 * Eight kinds of venue in one strip; one is open at a time and shows what it sells. The photo keeps its size while its
 * panel opens round it. Below 1024px it is a row to swipe.
 *
 * Panels are painted with the page on purpose: no will-change, 3D transform or clip-path. As clipped layers of their own,
 * some graphics cards take them for solid cover and stop repainting the page around them, which smears as you scroll.
 */
export function Venues() {
  const us = useMarket() === "us";
  const local = useLocal(VENUES_BD);
  const VENUES = local.map((v) => ({ ...v, ...(us ? US_PHOTO[v.id] : null) }));
  const [open, setOpen] = useState(1);
  const [held, setHeld] = useState(false);
  const strip = useRef<HTMLUListElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const share = useRef<number[]>(VENUES_BD.map((_, i) => (i === 1 ? 1 : 0)));
  const kick = useRef<() => void>(() => {});
  const seen = useInView(strip, { once: false, margin: "0px", threshold: 0.4 });

  useLayoutEffect(() => {
    let target = 1, W = 0;
    const place = () => {
      const el = strip.current;
      if (!el) return;
      const wide = view.w >= 1024;
      const full = Math.min(720, W * (W < 1080 ? 0.42 : 0.48));
      const slim = (W - full - GAP * (COUNT - 1)) / (COUNT - 1);
      el.style.setProperty("--full", `${full}px`);
      let x = 0;
      items.current.forEach((li, i) => {
        if (!li) return;
        if (!wide) {
          li.removeAttribute("style");
          return;
        }
        const s = share.current[i];
        const w = slim + (full - slim) * s;
        li.style.left = `${x}px`;
        li.style.width = `${w}px`;
        li.style.setProperty("--x", `${(w - full) / 2}px`);
        li.style.setProperty("--s", s.toFixed(3));
        x += w + GAP;
      });
    };
    const run = (_: number, dt: number) => {
      let off = 0;
      share.current = share.current.map((v, i) => {
        const to = i === target ? 1 : 0;
        const next = reduced() ? to : damp(v, to, 5.5, dt);
        off = Math.max(off, Math.abs(to - next));
        return next;
      });
      // They always add up to one open panel, so the strip never changes width.
      if (off < 0.0008) share.current = share.current.map((_, i) => (i === target ? 1 : 0));
      place();
      if (off >= 0.0008) next(WRITE, run);
    };
    kick.current = () => {
      target = Number(strip.current?.dataset.open ?? 1);
      next(WRITE, run);
    };
    const fit = () => { W = strip.current?.clientWidth ?? 0; place(); };
    fit();
    const ro = new ResizeObserver(fit);
    if (strip.current) ro.observe(strip.current);
    return () => {
      ro.disconnect();
      drop(WRITE, run);
    };
  }, []);

  useEffect(() => kick.current(), [open]);

  useEffect(() => {
    if (!seen || held || reduced() || innerWidth < 1024) return;
    const t = setTimeout(() => setOpen((v) => (v + 1) % COUNT), STAY);
    return () => clearTimeout(t);
  }, [seen, held, open]);

  return (
    <section id="use-cases" aria-labelledby="v2-venues" className="cf-v2-venues">
      <Container>
        <h2 id="v2-venues" data-reveal className="cf-h2">
          If it sells time, it runs here.
        </h2>
        <ul
          ref={strip}
          data-reveal
          data-open={open}
          data-playing={seen && !held ? "" : undefined}
          style={delay(90)}
          onPointerLeave={() => setHeld(false)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
        >
          {VENUES.map((v, i) => (
            <li key={v.id} ref={(el) => void (items.current[i] = el)} data-on={open === i ? "" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a fixed photo, already the right size */}
              <img {...picture(`/website/venues${us ? "-us" : ""}/${v.id}.jpg`, "(min-width: 1024px) 50vw, 540px")} alt="" loading="lazy" decoding="async" />
              <button
                type="button"
                aria-pressed={open === i}
                className="cf-v2-venue-hit"
                onPointerMove={(e) => {
                  // Only a hand moving the mouse opens a panel, not the page scrolling under it.
                  if (e.pointerType !== "mouse" || (!e.movementX && !e.movementY) || (held && open === i)) return;
                  setHeld(true);
                  setOpen(i);
                }}
                onFocus={() => {
                  setHeld(true);
                  setOpen(i);
                }}
                onClick={() => setOpen(i)}
              >
                <span className="cf-v2-venue-slim">{v.name}</span>
                <span className="cf-v2-venue-full">
                  <span>
                    <b>{v.name}</b>
                    <small>{v.sells}</small>
                  </span>
                  <span className="cf-v2-venue-item">
                    <span>{v.item}</span>
                    <b>{v.price}</b>
                  </span>
                </span>
              </button>
              <a href={v.src} target="_blank" rel="noreferrer" tabIndex={-1} className="cf-v2-venue-by">
                Photo: {v.by}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
