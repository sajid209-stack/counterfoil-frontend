"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FOIL, GO_MARK, GO_STREAKS, GO_WORD, MARK, STREAK, WORD } from "./GoLogo";
import { SPLASH_IN_KEY } from "@/lib/prefsBoot";
import s from "./GoSplash.module.css";

/**
 * Opening Counterfoil Go.
 *
 * `/pos` opened as an address (typed, linked from the website, tapped on a home
 * screen) is the app being launched: the mark runs, becomes the Go logo, and the
 * logo travels to its place on the sign-in screen, which is what is underneath.
 * Moving to `/pos` inside the app is not a launch and shows nothing, and
 * reloading a till you are signed in to puts you straight back on it, so nobody
 * is signed out in the middle of a sale.
 *
 * Whether to play is decided by the boot script (`lib/prefsBoot`), before the
 * first paint, by marking <html data-splash>. This only ends it: when the
 * animation is over AND sign-in is on the page, or at once on a tap or a key.
 */

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

const FINGERS = [
  { x: 21, y: 13, at: "690ms", far: "28%" },
  { x: 18, y: 23, at: "640ms", far: "40%" },
  { x: 18, y: 43, at: "665ms", far: "36%" },
  { x: 21, y: 53, at: "710ms", far: "24%" },
];
const CUTS = [
  { y: 18, at: "745ms" },
  { y: 33, at: "715ms" },
  { y: 48, at: "765ms" },
];
const SPARKS = [
  { x: 20, y: 33, w: 11, at: "620ms" },
  { x: 0, y: 33, w: 17, at: "680ms" },
  { x: 12, y: 17, w: 8, at: "700ms" },
  { x: 12, y: 49, w: 8, at: "740ms" },
];
/* Nearer lines are thicker and faster. They keep off the band the mark runs in. */
const LINES = [
  { top: "14%", len: "34vw", h: 1.6, at: "640ms", for: "520ms" },
  { top: "23%", len: "18vw", h: 2.6, at: "860ms", for: "400ms", hot: true },
  { top: "31%", len: "52vw", h: 3.6, at: "620ms", for: "430ms" },
  { top: "38%", len: "22vw", h: 1.6, at: "900ms", for: "440ms" },
  { top: "62%", len: "26vw", h: 2.6, at: "660ms", for: "420ms", hot: true },
  { top: "68%", len: "44vw", h: 1.6, at: "820ms", for: "480ms" },
  { top: "76%", len: "60vw", h: 4.4, at: "720ms", for: "400ms" },
  { top: "82%", len: "14vw", h: 2.6, at: "930ms", for: "380ms", hot: true },
  { top: "87%", len: "28vw", h: 1.6, at: "900ms", for: "440ms" },
];

/* <html data-splash> is the state; the server always draws the splash, hidden. */
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const isOn = () => !!document.documentElement.dataset.splash;
const end = () => { delete document.documentElement.dataset.splash; listeners.forEach((f) => f()); };

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function GoSplash() {
  const on = useSyncExternalStore(subscribe, isOn, () => true);
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);

  /* Being on any till screen means being signed in; the sign-in screen means
     not. The boot script reads this on a reload. */
  useEffect(() => {
    if (on) return;
    try {
      if (pathname === "/login" || pathname.startsWith("/login/")) sessionStorage.removeItem(SPLASH_IN_KEY);
      else sessionStorage.setItem(SPLASH_IN_KEY, "1");
    } catch { /* private mode: the splash plays again on a reload */ }
  }, [on, pathname]);

  useEffect(() => {
    if (!isOn()) return;
    const html = document.documentElement;
    const still = html.dataset.splash === "still";
    let live = true;
    let skipped = false;
    router.replace("/login");

    const moves = () => stage.current?.getAnimations({ subtree: true }) ?? [];
    const lines = () => root.current?.getAnimations({ subtree: true }) ?? [];
    let skip = () => {};
    const skipping = new Promise<void>((r) => { skip = () => { skipped = true; r(); }; });
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    (async () => {
      const played = still ? wait(700) : Promise.all(moves().map((a) => a.finished)).then(() => wait(100));
      await Promise.race([played.catch(() => {}), skipping]);
      /* Sign-in may still be on its way on a slow line: the logo waits for it. */
      const until = performance.now() + 6000;
      let goal: Element | null = null;
      while (live && !(goal = document.querySelector("main [data-go-logo]")) && performance.now() < until) await frame();
      if (!live) return;
      if (skipped) for (const a of lines()) if (a.playState !== "finished" && a.effect?.getTiming().delay !== 9000) a.finish();

      if (!still) html.dataset.splash = "out";
      const from = stage.current?.getBoundingClientRect();
      const to = goal?.getBoundingClientRect();
      const ease = "cubic-bezier(0.5, 0, 0.1, 1)";
      /* The logo goes first, over clean ground; sign-in comes up around it. */
      const leaving: (Animation | undefined)[] = [
        ground.current?.animate({ opacity: [1, 0] }, { duration: still ? 200 : 300, delay: still ? 0 : 270, easing: "ease-out", fill: "both" }),
      ];
      if (from && to && to.width && !still) {
        const x = to.left + to.width / 2 - (from.left + from.width / 2);
        const y = to.top + to.height / 2 - (from.top + from.height / 2);
        leaving.push(stage.current?.animate(
          { transform: ["none", `translate3d(${x}px, ${y}px, 0) scale(${to.width / from.width})`] },
          { duration: 520, easing: ease, fill: "both" },
        ));
      } else {
        leaving.push(stage.current?.animate({ opacity: [1, 0] }, { duration: 200, fill: "both" }));
      }
      await Promise.all(leaving.map((a) => a?.finished)).catch(() => {});
      if (live) end();
    })();

    return () => {
      live = false;
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [router]);

  if (!on) return null;
  return (
    <div ref={root} className={s.splash} aria-hidden data-testid="go-splash">
      <div ref={ground} className={s.ground} />
      <div className={s.lines}>
        {LINES.map((l) => (
          <i key={l.top} className={l.hot ? `${s.line} ${s.hot}` : s.line} style={v({ "--top": l.top, "--len": l.len, "--h": l.h, "--at": l.at, "--for": l.for })} />
        ))}
      </div>
      <div ref={stage} className={s.stage}>
        <div className={s.name}>
          <div className={s.word}><svg viewBox="101 0 500 71"><path d={WORD} fill="currentColor" /></svg></div>
          <div className={s.go}><svg viewBox="101 0 500 71"><path d={GO_WORD} fill={STREAK} /></svg></div>
        </div>
        <div className={s.place}>
          <div className={s.arrive}>
            <div className={s.run}>
              <div className={s.whole}><svg viewBox="0 0 79 80"><path d={MARK} fill="currentColor" /></svg></div>
              <div className={s.parts}>
                {SPARKS.map((p) => <i key={`${p.x}-${p.y}`} className={s.spark} style={v({ "--x": p.x, "--y": p.y, "--w": p.w, "--at": p.at })} />)}
                <i className={s.back} />
                {FINGERS.map((p) => <i key={p.y} className={s.finger} style={v({ "--x": p.x, "--y": p.y, "--at": p.at, "--far": p.far })} />)}
                <div className={s.cuts}>{CUTS.map((p) => <i key={p.y} className={s.cut} style={v({ "--y": p.y, "--at": p.at })} />)}</div>
                <svg viewBox="0 0 95 71"><path d={FOIL} fill="currentColor" /></svg>
              </div>
              <div className={s.done}>
                <svg viewBox="0 0 95 71"><path d={GO_MARK} fill="currentColor" /><path d={GO_STREAKS} fill={STREAK} /></svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
