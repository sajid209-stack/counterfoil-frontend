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

/* Places are in the mark's own units; `far` is how far past its place each goes. */
const FINGERS = [
  { x: 21, y: 13, at: "480ms", far: "13%" },
  { x: 18, y: 23, at: "440ms", far: "24%" },
  { x: 18, y: 43, at: "460ms", far: "20%" },
  { x: 21, y: 53, at: "500ms", far: "10%" },
];
const CUTS = [
  { y: 18, at: "620ms" },
  { y: 33, at: "590ms" },
  { y: 48, at: "640ms" },
];
const SPARKS = [
  { x: 20, y: 33, w: 11, at: "500ms", far: 16 },
  { x: 0, y: 33, w: 17, at: "440ms", far: 26 },
  { x: 12, y: 17, w: 8, at: "480ms", far: 20 },
  { x: 12, y: 49, w: 8, at: "510ms", far: 14 },
];
/* `y` is from the middle of the mark, which is 71 tall. */
const LINES = [
  { y: -62, len: 46, max: 0.34, at: "420ms" },
  { y: -49, len: 26, max: 0.9, at: "560ms", hot: true },
  { y: 47, len: 58, max: 0.34, at: "500ms" },
  { y: 60, len: 30, max: 0.34, at: "640ms" },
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
      const played = still ? wait(700) : Promise.all(moves().map((a) => a.finished)).then(() => wait(220));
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
      const ease = "cubic-bezier(0.5, 0, 0.15, 1)";
      /* The logo goes first, over clean ground; sign-in comes up around it. */
      const leaving: (Animation | undefined)[] = [
        ground.current?.animate({ opacity: [1, 0] }, { duration: still ? 200 : 420, delay: still ? 0 : 380, easing: "cubic-bezier(0.37, 0, 0.63, 1)", fill: "both" }),
      ];
      if (from && to && to.width && !still) {
        const x = to.left + to.width / 2 - (from.left + from.width / 2);
        const y = to.top + to.height / 2 - (from.top + from.height / 2);
        leaving.push(stage.current?.animate(
          { transform: ["none", `translate3d(${x}px, ${y}px, 0) scale(${to.width / from.width})`] },
          { duration: 720, easing: ease, fill: "both" },
        ));
        /* What is under the logo comes up a little as it is uncovered. */
        const main = goal?.closest("main");
        for (const el of [...(goal?.parentElement?.children ?? []), ...(main?.children ?? [])]) {
          if (el.contains(goal) || el.classList.contains("sr-only")) continue;
          leaving.push(el.animate({ transform: ["translate3d(0, 14px, 0)", "none"] }, { duration: 560, delay: 300, easing: "cubic-bezier(0.2, 0, 0, 1)", fill: "backwards" }));
        }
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
          <i key={l.y} className={l.hot ? `${s.line} ${s.hot}` : s.line} style={v({ "--y": l.y, "--len": l.len, "--max": l.max, "--at": l.at })} />
        ))}
      </div>
      <div ref={stage} className={s.stage}>
        <div className={s.name}>
          <div className={s.word}>
            <svg viewBox="97 0 470 71"><path d={WORD} fill="currentColor" /><path d={GO_WORD} fill={STREAK} /></svg>
          </div>
        </div>
        <div className={s.place}>
          <div className={s.arrive}>
            <div className={s.run}>
              <div className={s.whole}><svg viewBox="0 0 79 80"><path d={MARK} fill="currentColor" /></svg></div>
              <div className={s.parts}>
                {SPARKS.map((p) => <i key={`${p.x}-${p.y}`} className={s.spark} style={v({ "--x": p.x, "--y": p.y, "--w": p.w, "--at": p.at, "--far": p.far })} />)}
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
