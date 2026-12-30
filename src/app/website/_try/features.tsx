"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useMarket, useSay } from "../_market/client";
import { Choose, Do, Out, Slide, Try, clock, usePrice, vars } from "./kit";
import { picture } from "../_components/picture";

/* One working example for each Platform page. */

const COLOURS = ["#f94a00", "#1f6f5c", "#2f55d4", "#8a34c8", "#b3264b"];
const STOCK = [{ name: "General Admission", taka: 500, photo: ["/demo/pages/admission-2.jpg", "/demo/hudson/fort-1.jpg"] }, { name: "Heritage Walking Tour", taka: 1200, photo: ["/demo/pages/sundarbans-3.jpg", "/demo/hudson/harbor-2.jpg"] }, { name: "Threads of the Delta", taka: 300, photo: ["/demo/pages/textile-3.jpg", "/demo/hudson/gallery-1.jpg"] }];

function Storefront() {
  const say = useSay(), price = usePrice(), us = useMarket() === "us";
  const [colour, setColour] = useState(COLOURS[1]);
  const [on, setOn] = useState([true, true, false]);
  return (
    <Try
      label="Dress the storefront"
      stage={
        <div className="cf-try-shop" style={vars({ "--c": colour })}>
          <header>
            <b>{say("Lalbagh Fort")}</b>
            <span>Book tickets</span>
          </header>
          <ul>
            {STOCK.map((s, i) => (
              <li key={s.name} data-off={!on[i] || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph, sized by its frame */}
                <img {...picture(s.photo[us ? 1 : 0], "(min-width: 1024px) 420px, 60vw")} alt="" loading="lazy" />
                <p>{say(s.name)}</p>
                <span>{price(s.taka)}</span>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <fieldset className="cf-try-set cf-try-inks">
        <legend>{say("Your colour")}</legend>
        {COLOURS.map((c) => (
          <button key={c} type="button" aria-label={c} aria-pressed={c === colour} style={{ background: c }} onClick={() => setColour(c)} />
        ))}
      </fieldset>
      <fieldset className="cf-try-set">
        <legend>Sold online</legend>
        {STOCK.map((s, i) => (
          <label key={s.name} className="cf-try-switch">
            {say(s.name)}
            <input type="checkbox" role="switch" checked={on[i]} onChange={() => setOn(on.map((x, k) => (k === i ? !x : x)))} />
          </label>
        ))}
      </fieldset>
      <p className="cf-try-fine">Switched off here, a booking still sells at the counter.</p>
    </Try>
  );
}

const WAYS = { bd: ["Cash", "bKash", "Bangla QR"], us: ["Card", "Cash", "Cash App Pay"] };

function Payments() {
  const say = useSay(), price = usePrice(), ways = WAYS[useMarket()];
  const [way, setWay] = useState(0);
  const [paid, setPaid] = useState<{ way: number; taka: number }[]>([{ way: 1, taka: 1000 }]);
  const bill = 2400, sum = paid.reduce((n, p) => n + p.taka, 0), left = Math.max(0, bill - sum), back = Math.max(0, sum - bill);
  const cash = ways[way] === "Cash";
  return (
    <Try
      label="Split a payment"
      stage={
        <div className="cf-try-bill">
          <p>
            Order total <b>{price(bill)}</b>
          </p>
          <div aria-hidden>
            {paid.map((p, i) => (
              <i key={i} data-way={p.way} style={{ flexGrow: Math.min(p.taka, bill) }} />
            ))}
            {left > 0 && <i data-left style={{ flexGrow: left }} />}
          </div>
          <ol>
            {paid.map((p, i) => (
              <li key={i}>
                <span data-way={p.way}>{ways[p.way]}</span>
                <b>{price(p.taka)}</b>
              </li>
            ))}
            {back > 0 && (
              <li>
                <span>Change to give</span>
                <b>{price(back)}</b>
              </li>
            )}
          </ol>
        </div>
      }
    >
      <Out label={left ? "Still owed" : "Paid"} value={price(left || bill)} note={left ? "It stays on the order until it is taken, now or at the door." : back ? `${say("Give back")} ${price(back)}.` : "Two ways to pay, one order, one receipt."} />
      <Choose label="Take it by" value={way} onChange={setWay} options={ways.map((w, i) => ({ id: i, label: w }))} />
      <div className="cf-try-do">
        <Do disabled={!left} onClick={() => setPaid([...paid, { way, taka: Math.min(left, 500) }])}>{price(500)}</Do>
        <Do disabled={!left} onClick={() => setPaid([...paid, { way, taka: cash ? Math.ceil(left / 1000) * 1000 : left }])}>{cash ? price(Math.ceil(left / 1000) * 1000 || 1000) : "The rest"}</Do>
        <Do ghost onClick={() => setPaid([])}>Clear</Do>
      </div>
    </Try>
  );
}

const D0 = Date.UTC(2027, 0, 1), DAY = 864e5;

function Memberships() {
  const say = useSay(), bd = useMarket() === "bd";
  const [pause, setPause] = useState(30);
  const [more, setMore] = useState(0);
  const end = 180 + more * 180 + pause, span = 620;
  const date = (n: number) => { const d = new Date(D0 + n * DAY); return `${say(`${d.getUTCDate()} ${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}`)}${bd ? "" : ","} ${d.getUTCFullYear()}`; };
  return (
    <Try
      label="Pause and renew a membership"
      stage={
        <div className="cf-try-term">
          <p>
            {say("Nadia Islam")} <span>Six-month plan, from {date(0)}</span>
          </p>
          <div aria-hidden>
            <i style={{ flexGrow: 70 }}><span>Active</span></i>
            {pause > 0 && <i data-pause style={{ flexGrow: pause }} />}
            <i style={{ flexGrow: 110 }} />
            {Array.from({ length: more }, (_, i) => (
              <i key={i} data-more style={{ flexGrow: 180 }}>Renewed</i>
            ))}
            <span style={{ flexGrow: Math.max(0, span - end) }} />
          </div>
          <Slide label="Days on pause" min={0} max={90} step={5} value={pause} text={String(pause)} onChange={setPause} />
        </div>
      }
    >
      <Out label="Membership ends" value={date(end)} note={more ? "The new period starts where the old one ends, so renewing early loses nothing." : pause ? `${pause} days on pause, ${pause} days added to the end.` : "No pause, so it ends on the day it always would."} />
      <div className="cf-try-do">
        <Do disabled={more > 1} onClick={() => setMore(more + 1)}>Renew early</Do>
        <Do ghost onClick={() => { setMore(0); setPause(0); }}>Start again</Do>
      </div>
    </Try>
  );
}

type Place = "counter" | "online" | "hold";

function Booking() {
  const [places, setPlaces] = useState<Place[]>([...Array(12).fill("counter"), ...Array(9).fill("online"), ...Array(6).fill("hold")]);
  const [wait, setWait] = useState(0);
  const cap = 48, left = cap - places.length, held = places.filter((p) => p === "hold").length;
  const count = (k: Place) => places.filter((p) => p === k).length;
  const rows = [["counter", count("counter"), "Sold at the counter"], ["online", count("online"), "Sold online"], ["hold", held, "On hold"], ["left", left, "Still free"]] as const;
  const add = (p: Place, n: number) => (n <= left ? setPlaces([...places, ...Array<Place>(n).fill(p)]) : setWait(wait + n));
  return (
    <Try
      label="Fill a session"
      stage={
        <div className="cf-try-room">
          <div aria-hidden>
            {rows.map(([as, n]) => <i key={as} data-as={as} style={{ flexGrow: n }} />)}
          </div>
          <dl>
            {rows.map(([as, n, label]) => (
              <div key={as} data-as={as}>
                <dt>{label}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      }
    >
      <Out label="Left to sell" value={String(left)} bad={!left} note={wait ? `${wait} on the waitlist. Release the hold and there is room again.` : "Counter, website and holds all take from this one number."} />
      <div className="cf-try-do">
        <Do onClick={() => add("counter", 3)}>Sell 3 at the counter</Do>
        <Do onClick={() => add("online", 5)}>Sell 5 online</Do>
        <Do ghost disabled={left < 6} onClick={() => add("hold", 6)}>Hold 6</Do>
        <Do ghost disabled={!held} onClick={() => { setPlaces(places.filter((p) => p !== "hold")); setWait(0); }}>Release holds</Do>
      </div>
    </Try>
  );
}

const PARTY = [{ name: "Nusrat Jahan", size: 4, owes: 0 }, { name: "Imran Hossain", size: 2, owes: 800 }, { name: "Maliha Chowdhury", size: 3, owes: 0 }];

function CheckIn() {
  const say = useSay(), price = usePrice();
  const [inn, setIn] = useState([2, 0, 0]);
  const [owes, setOwes] = useState(PARTY.map((p) => p.owes));
  const total = inn.reduce((a, b) => a + b, 0);
  return (
    <Try
      label="Check a party in, in parts"
      stage={
        <ul className="cf-try-party">
          {PARTY.map((p, i) => (
            <li key={p.name}>
              <p>
                {say(p.name)}
                <small>{owes[i] ? `${price(owes[i])} still to pay` : inn[i] === p.size ? "Everyone is in" : `${inn[i]} of ${p.size} in`}</small>
              </p>
              <span>
                {Array.from({ length: p.size }, (_, k) => (
                  <button key={k} type="button" disabled={!!owes[i]} aria-pressed={k < inn[i]} aria-label={`${say(p.name)}: guest ${k + 1}`} onClick={() => setIn(inn.map((n, x) => (x === i ? (k < n ? k : k + 1) : n)))} />
                ))}
              </span>
              {owes[i] ? <Do ghost onClick={() => setOwes(owes.map((o, x) => (x === i ? 0 : o)))}>Take the balance</Do> : <Do ghost disabled={inn[i] === p.size} onClick={() => setIn(inn.map((n, x) => (x === i ? p.size : n)))}>All in</Do>}
            </li>
          ))}
        </ul>
      }
    >
      <Out label="In, for the 11:00 AM" value={`${total} of 9`} note={owes[1] ? "Tap a guest to let one person in. A booking that owes money waits until it is settled." : total === 9 ? "The whole session has arrived." : "Late guests stay on the same booking."} />
      <Do ghost onClick={() => { setIn([0, 0, 0]); setOwes(PARTY.map((p) => p.owes)); }}>Start the day again</Do>
    </Try>
  );
}

const ROLES = [{ id: 500, label: "Cashier" }, { id: 2000, label: "Supervisor" }, { id: 5000, label: "Manager" }];

function Access() {
  const price = usePrice();
  const [cap, setCap] = useState(500);
  const [ask, setAsk] = useState(1200);
  const ok = ask <= cap;
  return (
    <Try
      label="Try a refund against a limit"
      stage={
        <div className="cf-try-limit" data-no={!ok || undefined} style={vars({ "--ask": ask / 5000, "--cap": cap / 5000 })}>
          <Choose label="Signed in as" value={cap} onChange={setCap} options={ROLES} />
          <div aria-hidden>
            <i />
            <b>
              <span>Limit {price(cap)}</span>
            </b>
          </div>
          <Slide label="Refund" min={100} max={5000} step={100} value={ask} text={price(ask)} onChange={setAsk} />
        </div>
      }
    >
      <Out label={ok ? "Refunded on the spot" : "Sent as a request"} value={price(ask)} bad={!ok} note={ok ? "Within this role's limit, so the guest leaves with it settled." : "Above this role's limit. Someone who may approve it sees it in Orders."} />
    </Try>
  );
}

const LANES = 4, FROM = 14, SPAN = 8;
const FIXED = [{ lane: 0, at: 15, long: 2, name: "Rahim Uddin" }, { lane: 1, at: 17, long: 1.5, name: "Sadia Afrin" }, { lane: 2, at: 14, long: 1, name: "Omar Haque" }, { lane: 2, at: 19, long: 2, name: "Maliha Chowdhury" }, { lane: 3, at: 16, long: 1.5, name: "Kazi Nabil" }];

function Day() {
  const say = useSay();
  const board = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const [safe, setSafe] = useState({ lane: 1, at: 15 });
  const [me, setMe] = useState(safe);
  const [held, setHeld] = useState(false);
  const long = 1.5, clash = (m: typeof me) => FIXED.find((f) => f.lane === m.lane && m.at < f.at + f.long && f.at < m.at + long);
  const bad = clash(me);
  const move = (e: PointerEvent) => {
    if (grab.current === null || !board.current) return;
    const r = board.current.getBoundingClientRect(), w = r.width / SPAN;
    setMe({ lane: Math.max(0, Math.min(LANES - 1, Math.floor(((e.clientY - r.top) / r.height) * LANES))), at: Math.max(FROM, Math.min(FROM + SPAN - long, FROM + Math.round(((e.clientX - r.left - grab.current) / w) * 2) / 2)) });
  };
  const drop = () => {
    if (grab.current === null) return;
    grab.current = null;
    setHeld(false);
    if (clash(me)) setMe(safe); else setSafe(me);
  };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [0, -0.5], ArrowRight: [0, 0.5], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    // A step that lands on someone else's booking goes on to the next free place in that direction.
    let n = { lane: me.lane + d[0], at: me.at + d[1] };
    while (clash(n)) n = { lane: n.lane + d[0], at: n.at + d[1] };
    if (n.lane < 0 || n.lane >= LANES || n.at < FROM || n.at > FROM + SPAN - long) return;
    setMe(n);
    setSafe(n);
  };
  const box = (b: { lane: number; at: number }, l: number) => ({ top: `${(b.lane / LANES) * 100}%`, left: `${((b.at - FROM) / SPAN) * 100}%`, width: `${(l / SPAN) * 100}%` });
  return (
    <Try
      label="Move a booking"
      stage={
        <div className="cf-try-day">
          <div aria-hidden className="cf-try-lane-hours">
            {Array.from({ length: SPAN }, (_, i) => (
              <span key={i}>{(FROM + i) % 12 || 12} PM</span>
            ))}
          </div>
          <div ref={board} className="cf-try-board">
            {FIXED.map((f) => (
              <span key={f.name} data-hit={bad === f || undefined} style={box(f, f.long)}>
                {say(f.name).split(" ")[0]}
              </span>
            ))}
            <button
              type="button"
              data-held={held || undefined}
              data-no={bad ? "" : undefined}
              aria-label={`${say("Nabila Anjum")}, Lane ${me.lane + 1}, ${clock(me.at)}. Use the arrow keys to move it.`}
              style={box(me, long)}
              onPointerDown={(e) => { grab.current = e.clientX - e.currentTarget.getBoundingClientRect().left; e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); }}
              onPointerMove={move}
              onPointerUp={drop}
              onPointerCancel={drop}
              onKeyDown={key}
            >
              {say("Nabila Anjum").split(" ")[0]}
            </button>
          </div>
        </div>
      }
    >
      <Out label={bad ? `Lane ${me.lane + 1} is taken then` : `Lane ${me.lane + 1}`} value={clock(me.at)} bad={!!bad} note={bad ? "Let go here and it returns to where it was." : `Until ${clock(me.at + long)}. Drag the orange booking to another lane or time.`} />
    </Try>
  );
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], OPENED = 10, HRS = 12;
const DAYS = [0.34, 0.38, 0.44, 0.52, 0.92, 1, 0.84];
const busy = (d: number, i: number) => Math.round(DAYS[d] * (0.16 + 0.95 * Math.exp(-(((i - (d > 3 ? 6.6 : 7.8)) / 2.5) ** 2)) + 0.34 * Math.exp(-(((i - 1.5) / 1.4) ** 2))) * 168) * 100;

function Busy() {
  const price = usePrice();
  const [at, setAt] = useState([5, 7]);
  const v = busy(at[0], at[1]), row = Array.from({ length: HRS }, (_, i) => busy(at[0], i)).reduce((a, b) => a + b, 0);
  return (
    <Try
      label="Find the busy hours"
      stage={
        <div className="cf-try-heat" role="grid" aria-label="Sales by day and hour, example figures">
          {WEEK.map((d, y) => (
            <div key={d} role="row">
              <b role="rowheader">{d}</b>
              {Array.from({ length: HRS }, (_, x) => (
                <button key={x} type="button" role="gridcell" aria-label={`${d} ${clock(OPENED + x)}: ${price(busy(y, x))}`} aria-selected={at[0] === y && at[1] === x} style={vars({ "--v": busy(y, x) / 18000 })} onPointerEnter={() => setAt([y, x])} onFocus={() => setAt([y, x])} onClick={() => setAt([y, x])} />
              ))}
            </div>
          ))}
          <div aria-hidden>
            <b />
            {Array.from({ length: HRS }, (_, x) => (
              <span key={x}>{x % 2 ? "" : `${(OPENED + x) % 12 || 12}`}</span>
            ))}
          </div>
        </div>
      }
    >
      <Out label={`${WEEK[at[0]]}, ${clock(OPENED + at[1])}`} value={price(v)} note={`${Math.round((v / row) * 100)}% of ${WEEK[at[0]]}'s sales. Example figures.`} />
      <div className="cf-try-scale" aria-hidden>
        <span>Quiet</span>
        <i />
        <span>Busy</span>
      </div>
    </Try>
  );
}

function Promo() {
  const say = useSay(), price = usePrice(), rate = useMarket() === "us" ? 0.08875 : 0.15;
  const [offer, setOffer] = useState(true);
  const [code, setCode] = useState(false);
  const [hand, setHand] = useState(0);
  const cap = 10, over = hand > cap, sum = 2000, half = offer ? 250 : 0, coupon = code ? (sum - half) * 0.1 : 0, off = over ? 0 : ((sum - half - coupon) * hand) / 100;
  const net = sum - half - coupon - off, tax = net * rate;
  return (
    <Try
      label="Take money off a sale"
      stage={
        <div className="cf-try-slip">
          <dl>
            <div><dt>4 × General Admission</dt><dd>{price(sum)}</dd></div>
            {offer && <div data-off><dt>Buy three, fourth half price</dt><dd>−{price(half)}</dd></div>}
            {code && <div data-off><dt>Code WINTER10</dt><dd>−{price(coupon)}</dd></div>}
            {off > 0 && <div data-off><dt>By the cashier, {hand}%</dt><dd>−{price(off)}</dd></div>}
            <div><dt>{say("VAT")} {+(rate * 100).toFixed(3)}%</dt><dd>{price(tax)}</dd></div>
            <div><dt>Total</dt><dd>{price(net + tax)}</dd></div>
          </dl>
        </div>
      }
    >
      <label className="cf-try-switch">
        Automatic offer
        <input type="checkbox" role="switch" checked={offer} onChange={() => setOffer(!offer)} />
      </label>
      <label className="cf-try-switch">
        Code WINTER10
        <input type="checkbox" role="switch" checked={code} onChange={() => setCode(!code)} />
      </label>
      <Slide label="By hand" min={0} max={25} value={hand} text={`${hand}%`} onChange={setHand} />
      <p className="cf-try-fine" aria-live="polite" data-bad={over || undefined}>
        {over ? `Over the cashier's ${cap}% limit, so it asks for a manager.` : `The cashier may take off up to ${cap}% alone.`}
      </p>
    </Try>
  );
}

const ALL = { "online-sales": Storefront, payments: Payments, memberships: Memberships, "booking-ticketing": Booking, "check-in": CheckIn, "access-control": Access, calendar: Day, analytics: Busy, promotions: Promo };

export function TryFeature({ id }: { id: string }) {
  const It = ALL[id as keyof typeof ALL];
  return It ? <It /> : null;
}
