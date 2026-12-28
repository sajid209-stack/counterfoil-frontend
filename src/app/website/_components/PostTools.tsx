"use client";

import { useState } from "react";
import { Out, Slide, Try, usePrice } from "../_try/kit";

/** The sum from the capacity post, to work with your own numbers. */
export function SlotSum() {
  const [room, setRoom] = useState(300);
  const [stay, setStay] = useState(90);
  const [every, setEvery] = useState(30);
  const n = Math.floor((room * Math.min(every, stay)) / stay);
  return (
    <Try
      label="Work out your own slot"
      stage={
        <>
          <Slide label="Comfortable limit" min={20} max={1000} step={10} value={room} text={`${room} people`} onChange={setRoom} />
          <Slide label="A visit takes" min={30} max={240} step={15} value={stay} text={`${stay} min`} onChange={setStay} />
          <Slide label="A slot starts every" min={15} max={120} step={15} value={every} text={`${every} min`} onChange={setEvery} />
        </>
      }
    >
      <Out label="People per slot" value={String(n)} note={`Start by selling ${Math.floor(n * 0.9)}, and see how long people really stay.`} />
    </Try>
  );
}

/** The sum from the pack or membership post. */
export function PackSum() {
  const price = usePrice();
  const [visits, setVisits] = useState(5);
  const pack = visits * 400, plan = 2400, same = pack === plan;
  return (
    <Try label="Pack or plan" stage={<Slide label="Visits in a month" min={1} max={14} value={visits} text={String(visits)} onChange={setVisits} />}>
      <Out label="Costs them less" value={same ? "The same" : pack < plan ? "The pack" : "The plan"} note={`${price(pack)} from a pack, ${price(plan)} on the plan.`} />
    </Try>
  );
}
