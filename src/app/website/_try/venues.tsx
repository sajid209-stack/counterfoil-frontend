"use client";

import { useState } from "react";
import { useSay } from "../_market/client";
import { Choose, Do, Out, Slide, Try, clock, usePrice, vars } from "./kit";

/* One working example for each kind of venue on the Solutions pages. */

const SLOTS = [{ h: 10, sold: 38 }, { h: 11, sold: 33 }, { h: 12, sold: 21 }, { h: 13, sold: 9 }, { h: 14, sold: 26 }, { h: 15, sold: 14 }];
const ROOM = 40;

function Heritage() {
  const say = useSay(), price = usePrice();
  const [sold, setSold] = useState(SLOTS.map((s) => s.sold));
  const [at, setAt] = useState(1);
  const [kind, setKind] = useState("family");
  const size = kind === "family" ? 4 : 1, left = ROOM - sold[at], fits = size <= left;
  return (
    <Try
      label="Sell timed entry"
      stage={
        <ul className="cf-try-slots">
          {SLOTS.map((s, i) => (
            <li key={s.h}>
              <button type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
                <b>{clock(s.h)}</b>
                <span aria-hidden className="cf-try-fill" style={vars({ "--p": sold[i] / ROOM, "--q": at === i && fits ? size / ROOM : 0 })} />
                <small>{sold[i] === ROOM ? "Full" : `${ROOM - sold[i]} left`}</small>
              </button>
            </li>
          ))}
        </ul>
      }
    >
      <Out label={`${clock(SLOTS[at].h)}, places left`} value={String(left)} bad={!fits} note={fits ? (size === 4 ? "One Family ticket admits four, so it takes four places." : "One Adult ticket takes one place.") : left ? "A family of four does not fit. Pick another time." : "This time is full. Pick another."} />
      <Choose label="Ticket" value={kind} onChange={setKind} options={[{ id: "adult", label: `Adult ${price(500)}` }, { id: "family", label: `Family ${price(1400)}` }]} />
      <Do disabled={!fits} onClick={() => setSold(sold.map((n, i) => (i === at ? n + size : n)))}>{`${say("Sell for")} ${clock(SLOTS[at].h)}`}</Do>
    </Try>
  );
}

const SPORTS = [{ name: "Football", place: "Field 1", rate: 1500, late: 2000 }, { name: "Cricket", place: "Field 1", rate: 1500, late: 2000 }, { name: "Badminton", place: "Court 1", rate: 800, late: 1000 }];
const HOURS = [15, 16, 17, 18, 19, 20];

function Turf() {
  const say = useSay(), price = usePrice();
  const [taken, setTaken] = useState<Record<string, number>>({ "Field 1-17": 1, "Court 1-19": 2 });
  const mine = Object.entries(taken).filter(([k]) => !["Field 1-17", "Court 1-19"].includes(k));
  const total = mine.reduce((n, [k, s]) => n + (Number(k.split("-")[1]) >= 18 ? SPORTS[s].late : SPORTS[s].rate), 0);
  return (
    <Try
      label="Book a shared field"
      stage={
        <div className="cf-try-grid" style={vars({ "--n": HOURS.length })}>
          <span />
          {HOURS.map((h) => (
            <b key={h}>{h - 12} PM</b>
          ))}
          {SPORTS.map((s, i) => [
            <p key={s.name}>
              {say(s.name)}
              <small>{say(s.place)}</small>
            </p>,
            ...HOURS.map((h) => {
              const key = `${s.place}-${h}`, by = taken[key], own = by === i, fixed = own && !mine.some(([k]) => k === key);
              const state = by === undefined ? "free" : own ? (fixed ? "booked" : "mine") : "blocked";
              return (
                <button
                  key={s.name + h}
                  type="button"
                  data-state={state}
                  disabled={state === "blocked" || fixed}
                  aria-label={`${say(s.name)}, ${h - 12} PM: ${state === "blocked" ? "blocked, the field is taken" : state === "mine" ? "your booking" : state}`}
                  onClick={() => setTaken((t) => { const n = { ...t }; if (own) delete n[key]; else n[key] = i; return n; })}
                >
                  {state === "free" ? price(h >= 18 ? s.late : s.rate) : state === "blocked" ? "Blocked" : state === "mine" ? "Yours" : "Booked"}
                </button>
              );
            }),
          ])}
        </div>
      }
    >
      <Out label="Your bookings" value={price(total)} note={mine.length ? "Football and cricket share Field 1, so booking one blocks the other." : "Tap a free hour. Evening rates start at 6 PM."} />
      <Do ghost disabled={!mine.length} onClick={() => setTaken({ "Field 1-17": 1, "Court 1-19": 2 })}>Start again</Do>
    </Try>
  );
}

function Classes() {
  const price = usePrice();
  const [used, setUsed] = useState(3);
  const [no, setNo] = useState(false);
  const left = 10 - used;
  return (
    <Try
      label="Use a class pack"
      stage={
        <div className="cf-try-pack">
          <p>10-Class Yoga Pack</p>
          <ol aria-label={`${used} of 10 classes used`}>
            {Array.from({ length: 10 }, (_, i) => (
              <li key={i} data-used={i < used || undefined}>
                {i + 1}
              </li>
            ))}
          </ol>
        </div>
      }
    >
      <Out label={no ? "Not let in" : "Classes left"} value={String(left)} bad={no} note={no ? "The pack is used up, and the door says so. Sell a new one to carry on." : `A pack is ${price(4000)}, so each class costs ${price(400)} instead of ${price(500)}.`} />
      <div className="cf-try-do">
        <Do onClick={() => (left ? setUsed(used + 1) : setNo(true))}>Scan at the door</Do>
        <Do ghost onClick={() => { setUsed(0); setNo(false); }}>Sell a new pack</Do>
      </div>
    </Try>
  );
}

const TRIPS = [{ name: "Heritage Walking Tour", h: 10, seats: 20, sold: 11 }, { name: "Old City by boat", h: 10, seats: 12, sold: 10 }, { name: "Heritage Walking Tour", h: 14, seats: 20, sold: 4 }];
const GUIDES = ["Rafi Ahmed", "Sadia Afrin", "Omar Haque"];

function Tours() {
  const say = useSay();
  const [lead, setLead] = useState<(number | null)[]>([0, null, null]);
  const [at, setAt] = useState(1);
  const busy = (g: number) => TRIPS.findIndex((t, i) => i !== at && t.h === TRIPS[at].h && lead[i] === g);
  return (
    <Try
      label="Give a departure its guide"
      stage={
        <ul className="cf-try-trips">
          {TRIPS.map((t, i) => (
            <li key={t.name + t.h}>
              <button type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
                <b>{clock(t.h)}</b>
                <span>
                  {say(t.name)}
                  <small>
                    {t.sold} of {t.seats} seats sold
                  </small>
                  <i aria-hidden style={vars({ "--p": t.sold / t.seats })} />
                </span>
                <em data-none={lead[i] === null || undefined}>{lead[i] === null ? say("Needs a guide") : say(GUIDES[lead[i]!])}</em>
              </button>
            </li>
          ))}
        </ul>
      }
    >
      <Out label={`${clock(TRIPS[at].h)} departure`} value={lead[at] === null ? say("No guide") : say(GUIDES[lead[at]!])} bad={lead[at] === null} note="A guide leading one tour is not offered for another at the same time." />
      <Choose label="Guide" value={lead[at] ?? -1} onChange={(g) => setLead(lead.map((x, i) => (i === at ? g : x)))} options={GUIDES.map((g, i) => ({ id: i, label: g, off: busy(i) >= 0 ? `On the other ${clock(TRIPS[at].h)}` : undefined }))} />
    </Try>
  );
}

const LINE = [
  { kind: "General admission", say: "Let in", why: "Ticket used once, just now", add: 1 },
  { kind: "Group ticket, admits 4", say: "Let in 3 of 4", why: "One is still outside, and still on the ticket", add: 3 },
  { kind: "General admission", say: "Refused", why: "Already used at 7:12 PM", add: 0 },
  { kind: "VIP", say: "Let in", why: "Ticket used once, just now", add: 1 },
  { kind: "Group ticket, admits 4", say: "Let in, last of 4", why: "The rest of the group is now in", add: 1 },
];

function Events() {
  const say = useSay();
  const [n, setN] = useState(0);
  const t = LINE[(n + LINE.length - 1) % LINE.length], inside = 812 + Array.from({ length: n }, (_, i) => LINE[i % LINE.length].add).reduce((a, b) => a + b, 0);
  return (
    <Try
      label="Scan tickets at the gate"
      stage={
        <div className="cf-try-gate" data-no={(n > 0 && !t.add) || undefined} key={n}>
          <p>{n ? say(t.say) : say("Ready to scan")}</p>
          <span>{n ? `${say(t.kind)}. ${say(t.why)}.` : say("Doors opened at 6:30 PM")}</span>
        </div>
      }
    >
      <Out label="Inside now" value={inside.toLocaleString("en-US")} note={`${(1200 - inside).toLocaleString("en-US")} of 1,200 tickets still to come.`} />
      <Do onClick={() => setN(n + 1)}>Scan the next ticket</Do>
    </Try>
  );
}

const ROWS = "ABCDEFGH".split(""), GONE = new Set([5, 6, 17, 18, 19, 28, 29, 41, 42, 43, 44, 53, 54, 55, 66, 67, 76, 77, 78, 90, 91]);

function Cinema() {
  const say = useSay(), price = usePrice();
  const [mine, setMine] = useState<number[]>([30, 31]);
  const tier = (i: number) => (i >= 72 ? "Balcony" : "Stalls"), cost = (i: number) => (i >= 72 ? 800 : 500);
  const flip = (i: number) => setMine(mine.includes(i) ? mine.filter((x) => x !== i) : [...mine, i].sort((a, b) => a - b).slice(-8));
  return (
    <Try
      label="Pick seats from the hall"
      stage={
        <div className="cf-try-hall">
          <p>Screen</p>
          {ROWS.map((r, y) => (
            <div key={r} data-tier={tier(y * 12)}>
              <b aria-hidden>{r}</b>
              {Array.from({ length: 12 }, (_, x) => {
                const i = y * 12 + x, gone = GONE.has(i);
                return <button key={x} type="button" disabled={gone} aria-pressed={mine.includes(i)} aria-label={`${say(tier(i))}, row ${r}, seat ${x + 1}${gone ? ", sold" : ""}`} onClick={() => flip(i)} />;
              })}
            </div>
          ))}
          <ul>
            <li data-tier="Stalls">{say("Stalls")} {price(500)}</li>
            <li data-tier="Balcony">{say("Balcony")} {price(800)}</li>
            <li data-tier="gone">Sold</li>
          </ul>
        </div>
      }
    >
      <Out label={mine.length === 1 ? "1 seat" : `${mine.length} seats`} value={price(mine.reduce((n, i) => n + cost(i), 0))} note={mine.length ? mine.map((i) => `${ROWS[Math.floor(i / 12)]}${(i % 12) + 1}`).join(", ") : "Tap a free seat."} />
      <Do ghost disabled={!mine.length} onClick={() => setMine([])}>Clear seats</Do>
    </Try>
  );
}

function Play() {
  const say = useSay(), price = usePrice();
  const [start, setStart] = useState(16);
  const [long, setLong] = useState(2);
  const [shoes, setShoes] = useState(4);
  const end = start + long, day = Math.max(0, Math.min(end, 17) - start), eve = long - day, from = 14, span = 8;
  const at = (h: number) => `${((h - from) / span) * 100}%`;
  return (
    <Try
      label="Price a lane"
      stage={
        <div className="cf-try-lane">
          <div aria-hidden className="cf-try-lane-hours">
            {Array.from({ length: span }, (_, i) => (
              <span key={i}>{(from + i) % 12 || 12} PM</span>
            ))}
          </div>
          <div aria-hidden className="cf-try-lane-floor" style={vars({ "--five": at(17) })}>
            <i style={{ left: at(start), width: `${(long / span) * 100}%` }}>
              {day > 0 && <b style={{ flexGrow: day }}>{price(1000)}</b>}
              {eve > 0 && <b data-eve style={{ flexGrow: eve }}>{price(1500)}</b>}
            </i>
          </div>
          <div className="cf-try-pair">
            <Slide label="Start" min={14} max={18} step={0.5} value={start} text={clock(start)} onChange={setStart} />
            <Slide label="Length" min={1} max={3} step={0.5} value={long} text={`${long} hr`} onChange={setLong} />
            <Slide label="Shoe hire" min={0} max={8} value={shoes} text={`${shoes} ${shoes === 1 ? "pair" : "pairs"}`} onChange={setShoes} />
          </div>
        </div>
      }
    >
      <Out
        label={`Lane 3, ${clock(start)} to ${clock(end)}`}
        value={price(day * 1000 + eve * 1500 + shoes * 100)}
        note={
          <dl>
            {day > 0 && <div><dt>{day} hr before 5 PM</dt><dd>{price(day * 1000)}</dd></div>}
            {eve > 0 && <div><dt>{eve} hr evening rate</dt><dd>{price(eve * 1500)}</dd></div>}
            {shoes > 0 && <div><dt>{say("Shoe hire")}</dt><dd>{price(shoes * 100)}</dd></div>}
          </dl>
        }
      />
    </Try>
  );
}

function Spa() {
  const say = useSay(), price = usePrice();
  const [who, setWho] = useState("any");
  const [oil, setOil] = useState(true);
  const [cut, setCut] = useState(30);
  const total = 3000 + (who === "nadia" ? 500 : 0) + (oil ? 500 : 0), now = Math.round((total * cut) / 100);
  return (
    <Try
      label="Book a treatment with a deposit"
      stage={
        <div className="cf-try-form">
          <Choose label="Therapist" value={who} onChange={setWho} options={[{ id: "any", label: "First free" }, { id: "karim", label: "Karim" }, { id: "nadia", label: "Nadia" }]} />
          <Choose label="Add-on" value={oil ? "oil" : "none"} onChange={(v) => setOil(v === "oil")} options={[{ id: "none", label: "None" }, { id: "oil", label: "Premium oils" }]} />
          <Slide label="Deposit" min={0} max={100} step={10} value={cut} text={`${cut}%`} onChange={setCut} />
          <div aria-hidden className="cf-try-split" style={vars({ "--p": cut / 100 })}>
            <i />
          </div>
        </div>
      }
    >
      <Out
        label="Due when they book"
        value={price(now)}
        note={
          <dl>
            <div><dt>Deep Tissue Massage, 60 min</dt><dd>{price(3000)}</dd></div>
            {who === "nadia" && <div><dt>{say("With Nadia")}</dt><dd>{price(500)}</dd></div>}
            {oil && <div><dt>{say("Premium oils")}</dt><dd>{price(500)}</dd></div>}
            <div><dt>On arrival</dt><dd>{price(total - now)}</dd></div>
          </dl>
        }
      />
    </Try>
  );
}

const PASSES = [{ id: 1, label: "Day", taka: 200 }, { id: 7, label: "Week", taka: 600 }, { id: 28, label: "Four weeks", taka: 1500 }, { id: 0, label: "Season", taka: 3500 }];
const OPEN = Date.UTC(2027, 0, 4), DAY = 864e5;
const MONTHS = [0, 1, 2].map((m) => {
  const first = new Date(Date.UTC(2027, m, 1));
  return { name: first.toLocaleString("en-US", { month: "long", timeZone: "UTC" }), lead: (first.getUTCDay() + 6) % 7, days: new Date(Date.UTC(2027, m + 1, 0)).getUTCDate(), from: (first.getTime() - OPEN) / DAY };
});

function Workshops() {
  const say = useSay(), price = usePrice();
  const [start, setStart] = useState(9);
  const [len, setLen] = useState(28);
  const end = len ? Math.min(start + len, 84) : 84, pass = PASSES.find((p) => p.id === len)!;
  const date = (i: number) => { const d = new Date(OPEN + i * DAY); return say(`${d.getUTCDate()} ${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}`); };
  return (
    <Try
      label="See how long a pass runs"
      stage={
        <div className="cf-try-season">
          <p>A twelve-week exhibition, closed on Mondays</p>
          <div tabIndex={0} role="region" aria-label={say("The season's days")}>
            {MONTHS.map((m) => (
              <section key={m.name}>
                <h3>{m.name}</h3>
                <div>
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, k) => <b key={k} aria-hidden>{d}</b>)}
                  {Array.from({ length: m.lead }, (_, k) => <span key={k} />)}
                  {Array.from({ length: m.days }, (_, k) => {
                    const i = m.from + k, off = i < 0 || i > 83 || i % 7 === 0;
                    return (
                      <button key={k} type="button" data-in={(!off && i >= start && i < end) || undefined} aria-pressed={i === start} aria-label={`${say("Start on")} ${date(i)}`} disabled={off} onClick={() => setStart(i)}>
                        {k + 1}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      }
    >
      <Out label={`${date(start)} to ${date(end - 1)}`} value={price(pass.taka)} note="Tap a day to start the pass there. A season pass always runs to the last day." />
      <Choose label="Pass" value={len} onChange={setLen} options={PASSES} />
    </Try>
  );
}

const ALL = { heritage: Heritage, turf: Turf, classes: Classes, tours: Tours, events: Events, cinema: Cinema, play: Play, spa: Spa, workshops: Workshops };

export function TryVenue({ id }: { id: string }) {
  const It = ALL[id as keyof typeof ALL];
  return It ? <It /> : null;
}
