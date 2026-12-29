"use client";

/* One clock for the whole page. Everything that moves takes its turn in the same frame, in this order:
     SCROLL  the page itself moves
     READ    positions are measured, all together
     WRITE   styles are changed, all together
     DRAW    the crowd is drawn at the positions just read
   Reading after writing makes the browser restyle the page again in the same frame. It used to happen five times a frame.
   So: never measure in WRITE, never set a style in READ. Spec: docs/website-v22.md */

export const SCROLL = 0, READ = 1, WRITE = 2, DRAW = 3;
type Job = (now: number, dt: number) => void;

const turns: Set<Job>[] = [new Set(), new Set(), new Set(), new Set()];
let frame = 0, busy = false, last = 0;

/** The screen, measured once per frame. Use it instead of innerWidth, innerHeight and scrollY, which can each force a layout.
 *  `H` is `h` without the phone's address bar sliding in and out: use it where a jump of 60px would show. */
export const view = { w: 0, h: 0, H: 0, y: 0 };
const size = () => {
  const w = innerWidth, h = innerHeight;
  const bar = w === view.w && Math.abs(h - view.H) < 140 && matchMedia("(pointer: coarse)").matches;
  view.w = w; view.h = h;
  if (!bar) view.H = h;
};

if (typeof window !== "undefined") size();

const flush = (now: number) => {
  busy = true;
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
  turns.forEach((set, turn) => {
    if (turn === READ) view.y = scrollY;
    const jobs = [...set];
    set.clear();
    for (const job of jobs) {
      try { job(now, dt); } catch (e) { reportError(e); }
    }
  });
  busy = false;
  const more = turns.some((s) => s.size);
  frame = more ? requestAnimationFrame(flush) : 0;
  last = more ? now : 0;
};

/** Run `job` once, at its turn: in this frame if that turn is still to come, else in the next. Ask again to keep going. */
export function next(turn: number, job: Job) {
  turns[turn].add(job);
  if (!frame && !busy) frame = requestAnimationFrame(flush);
}
export const drop = (turn: number, job: Job) => void turns[turn].delete(job);

const watchers = new Set<() => void>();
/** The page has moved. The smooth scroller calls this itself, so what follows the scroll is never a frame behind it. */
export const moved = () => watchers.forEach((w) => w());
const resized = () => { size(); moved(); };

/** Runs `read` in the READ turn whenever the page scrolls or changes size, and once at the start. */
export function watchScroll(read: Job) {
  if (!watchers.size) {
    size();
    view.y = scrollY;
    addEventListener("scroll", moved, { passive: true });
    addEventListener("resize", resized);
  }
  const wake = () => next(READ, read);
  watchers.add(wake);
  wake();
  return () => {
    watchers.delete(wake);
    drop(READ, read);
    if (watchers.size) return;
    removeEventListener("scroll", moved);
    removeEventListener("resize", resized);
  };
}
