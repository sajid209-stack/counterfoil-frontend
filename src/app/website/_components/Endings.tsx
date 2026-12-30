"use client";

import { useState } from "react";
import { PLATFORM, solutionHref, useCases as casesOf } from "./siteMap";
import { DemoButton } from "./DemoButton";
import { Dots } from "./Dots";
import { Shot, type ShotSpec } from "./page";
import { Arrow, Container, LinkButton, delay } from "./ui";
import { MarketLink, useLocal, useMarket, useSay } from "../_market/client";
import { picture } from "./picture";

/* How the inner pages end. Each kind of page has its own: the next part, the venues next door, a list of what to move. None is
   the home page's booking card. Spec: docs/website-v21.md */

const LIVE = PLATFORM.flatMap((g) => g.items.filter((i) => i.href && i.status !== "upcoming" && i.href.startsWith("/website/platform/")).map((i) => ({ title: i.title, href: i.href!, desc: i.desc })));

/** Platform: the next part, as large as its name, with its own screen coming up from the edge. */
export function NextPart({ href, shots }: { href: string; shots: Record<string, ShotSpec> }) {
  const all = useLocal(LIVE), at = all.findIndex((x) => x.href === href), next = all[(at + 1) % all.length];
  return (
    <section aria-label="Next part of the platform" className="cf-end-next">
      <Container>
        <MarketLink href={next.href}>
          <span data-reveal>
            <small>Next in the platform</small>
            <b>{next.title}</b>
            <em>{next.desc}</em>
            <Arrow />
          </span>
          <span aria-hidden data-reveal style={delay(100)} className="cf-end-peek">
            {shots[next.href] && <Shot shot={{ ...shots[next.href], alt: "" }} />}
          </span>
        </MarketLink>
        <p data-reveal className="cf-end-ask">
          <span>Rather see it with someone from our team?</span>
          <DemoButton variant="ghost" />
          <LinkButton href="/website/pricing" variant="ghost">See pricing</LinkButton>
        </p>
      </Container>
    </section>
  );
}

/** Solutions: the other venues, narrow until you reach for one. */
export function OtherVenues({ id }: { id: string }) {
  const cases = casesOf(useMarket()), at = cases.findIndex((c) => c.id === id);
  const others = Array.from({ length: 5 }, (_, k) => cases[(at + k + 1) % cases.length]);
  const [on, setOn] = useState(0);
  return (
    <section aria-label="Other venues" className="cf-end-venues">
      <Container>
        <div className="cf-end-head">
          <h2 data-reveal className="cf-h2">Run something else as well?</h2>
          <div data-reveal style={delay(80)}>
            <DemoButton>Show us your venue</DemoButton>
            <LinkButton href="/website/solutions" variant="ghost">All nine venues</LinkButton>
          </div>
        </div>
        <ul data-reveal className="cf-swipe">
          {others.map((u, i) => (
            <li key={u.id} data-on={on === i || undefined} onPointerEnter={() => setOn(i)}>
              <MarketLink href={solutionHref(u.id)} onFocus={() => setOn(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
                <img {...picture(u.photo, "(min-width: 1024px) 60vw, 100vw")} alt="" loading="lazy" decoding="async" />
                <span>
                  <b>{u.name}</b>
                  <em>{u.line}</em>
                </span>
              </MarketLink>
            </li>
          ))}
        </ul>
        <Dots n={others.length} />
        <p className="cf-in-fine">Photos: {others.map((u) => u.credit).join("; ")}.</p>
      </Container>
    </section>
  );
}

const MOVES = ["Ticket types and prices", "Sessions and opening hours", "Fields, lanes and rooms", "Guides and therapists", "Memberships", "Bookings already sold", "Staff and their limits", "The look of your page"];

/** Compare: tick what you have today, and it becomes the first thing we talk about. */
export function WhatMoves({ name }: { name?: string }) {
  const say = useSay();
  const [on, setOn] = useState<string[]>(MOVES.slice(0, 3));
  return (
    <section aria-label="What you would bring over" className="cf-end-moves">
      <Container>
        <div>
          <h2 data-reveal className="cf-h2">What would you bring over{name ? ` from ${name}` : ""}?</h2>
          <ul data-reveal style={delay(80)}>
            {MOVES.map((m) => (
              <li key={m}>
                <button type="button" aria-pressed={on.includes(m)} onClick={() => setOn(on.includes(m) ? on.filter((x) => x !== m) : [...on, m])}>
                  {say(m)}
                </button>
              </li>
            ))}
          </ul>
          <p data-reveal style={delay(140)} aria-live="polite">
            <span>{on.length ? `${on.length} ${on.length === 1 ? "thing" : "things"} to go through together, in a 30-minute call.` : "Starting from nothing is fine too."}</span>
            <DemoButton>Pick a time</DemoButton>
          </p>
        </div>
      </Container>
    </section>
  );
}

/** A quiet last line with one or two ways on. */
export function Onward({ title, children }: { title: string; children: React.ReactNode }) {
  const say = useSay();
  return (
    <section aria-label={say(title)} className="cf-end-on">
      <Container>
        <h2 data-reveal className="cf-in-big">{say(title)}</h2>
        <div data-reveal style={delay(80)}>{children}</div>
      </Container>
    </section>
  );
}
