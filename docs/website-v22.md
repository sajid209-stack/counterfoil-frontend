# Website v22: one clock, one scale

**The clock** (`_components/frame.ts`). Everything that moves takes a turn in the same frame: SCROLL, READ, WRITE, DRAW.
Never measure in WRITE or set a style in READ. Use `view` instead of `innerWidth`, `innerHeight` or `scrollY`.
Never write a changing CSS variable on `#cf-root`: it restyles the whole page. Write it on the smallest element that needs it.
Restyling on the home page, per frame while scrolling: 35 ms before, 0.8 ms after (211 and 3 ms with the processor slowed 4x).

- `watchScroll(read)` for anything that follows the scroll; `useGlide(read, write)` for a scene tied to it.
- Wheel and keyboard ease through Lenis. Touch keeps the device's own scrolling. Reduced motion gets neither.
- The crowd (`Crowd.tsx`, `QUALITY`) draws less when frames come late, and never goes back up.

**The scale.** Distances: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 112, 128. `--s-sec` above and below every section (64 phone, 80 tablet,
96 desktop), `--s-head` from a title to its content, `--grid-gap` between columns. Screens drawn from the app keep the app's own sizes.
Times: `--t-1` to `--t-6` (press, hover, switch, open, arrive, scene). Only scenes that play by themselves have their own length.

**The page behind the page** is dark (`:root:has(#cf-root)`); the app's cream used to flash at the edges.
