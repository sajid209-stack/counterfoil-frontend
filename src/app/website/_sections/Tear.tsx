"use client";

import "../_styles/tear.css";
import { useCallback, useEffect, useRef } from "react";
import { TicketCard } from "@/components/ui";
import { Wrap } from "../_components/quiet";
import { useScrollProgress } from "../_components/motion";

/* v13 · The stub you keep. Spec: docs/website-v13.md.

   A pinned stage after the hero. The real TicketCard comes forward out of the
   dark, a light runs along its perforation, and it tears: the guest's half
   lifts away, the stub stays. Then the line that explains the name lights word
   by word. Everything is driven by one number, `--p` (scroll progress 0 → 1),
   in tear.css; nothing re-renders while scrolling.

   Asset slot (HorizonX / Higgsfield, see docs §2): set TEAR_VIDEO to a
   locked-camera clip of a paper ticket tearing on black and it is scrubbed by
   the same progress behind the code-built tear. Unset, the code tear is the
   whole effect — and it stays the reduced-motion fallback either way. */
const TEAR_VIDEO: string | null = null;

/* The demo's own ticket (the same one Gate shows). */
const TICKET = {
  business: "Lalbagh Heritage Attractions",
  productName: "General Admission",
  tierName: "Adult",
  fields: [
    { label: "Date", value: "Wed 9 Dec" },
    { label: "Where", value: "Ahsan Manzil Museum" },
  ],
  code: "CF-2026-867839-01",
  gateHint: "Present at the gate · scan to check in",
  referenceLabel: "Reservation reference",
};

const LINE = "A counterfoil is the half of the ticket you keep.";
const TAIL = "Counterfoil keeps it for you: every sale, scan and refund on one record.";

/** Words lit by scroll: each carries its place in the sentence. */
function Lit({ text, from, n, className }: { text: string; from: number; n: number; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, k) => (
        <span key={k} className="cf-t-word" style={{ ["--i" as string]: (from + k) / n }}>
          {w}{" "}
        </span>
      ))}
    </span>
  );
}

export function Tear() {
  const ref = useRef<HTMLElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  /* Where the perforation is: the top of the stub, measured, so the two halves
     split exactly on the dashed line at any width. */
  useEffect(() => {
    const host = ticketRef.current;
    const section = ref.current;
    if (!host || !section) return;
    const measure = () => {
      const stub = host.querySelector("article > div:last-child") as HTMLElement | null;
      if (stub) section.style.setProperty("--cut", `${stub.offsetTop}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  const scrub = useCallback((p: number) => {
    const v = videoRef.current;
    if (v && v.duration) v.currentTime = p * v.duration;
  }, []);
  useScrollProgress(ref, 1, TEAR_VIDEO ? scrub : undefined);

  const words = LINE.split(" ").length + TAIL.split(" ").length;
  const ticket = <TicketCard data={TICKET} className="mx-auto" />;

  return (
    <section ref={ref} id="tear" aria-label="Why Counterfoil" className="cf-tear">
      <div className="cf-t-pin">
        {TEAR_VIDEO && <video ref={videoRef} className="cf-t-video" src={TEAR_VIDEO} muted playsInline preload="auto" aria-hidden />}
        <Wrap className="cf-t-grid">
          <div className="cf-t-stage" role="img" aria-label="A General Admission ticket tears along its perforation: the guest keeps the top half, the stub with the QR code stays.">
            <div aria-hidden className="cf-t-ticket" ref={ticketRef}>
              {/* the stub (stays) */}
              <div className="cf-t-half cf-t-stub">{ticket}</div>
              {/* the guest's half (leaves) */}
              <div className="cf-t-half cf-t-guest">{ticket}</div>
              <span className="cf-t-perf" />
            </div>
          </div>
          <p className="cf-t-copy cf-q-h1">
            <Lit text={LINE} from={0} n={words} />
            <Lit text={TAIL} from={LINE.split(" ").length} n={words} className="cf-t-tail" />
          </p>
        </Wrap>
      </div>
    </section>
  );
}
