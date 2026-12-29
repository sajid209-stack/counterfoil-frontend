"use client";

import { useEffect, useRef } from "react";

/** Outline buttons that stand straight on the moving background. */
const ON_CROWD = "main :is(.cf-v2-hero-cta, .cf-end-head, .cf-end-ask) .cf-btn-ghost";

/** The blur behind those buttons. It cannot sit on the button: `main` is kept at 0.999 opacity against smearing (v2.css),
 *  and a browser blurs nothing beyond such a layer. So each button gets a pane under `main` and over the crowd, at the
 *  same place on the page. Panes scroll with the page by themselves; they are only placed again when the layout changes. */
export function Frost() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = layer.current, root = host?.parentElement;
    if (!host || !root) return;
    const place = (el: HTMLElement | null) => {
      // Not getBoundingClientRect: that would include the lift of a button still arriving.
      let x = 0, y = 0;
      for (let e = el; e; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
      return [x, y];
    };
    let raf = 0;
    const lay = () => {
      raf = 0;
      const buttons = [...root.querySelectorAll<HTMLElement>(ON_CROWD)];
      while (host.childElementCount > buttons.length) host.lastElementChild!.remove();
      while (host.childElementCount < buttons.length) {
        const pane = document.createElement("i");
        // Inline: the build drops `backdrop-filter` from the stylesheets.
        pane.style.cssText = "-webkit-backdrop-filter:blur(10px) saturate(1.5) brightness(1.15);backdrop-filter:blur(10px) saturate(1.5) brightness(1.15)";
        host.append(pane);
      }
      const [x0, y0] = place(host);
      const at = buttons.map((b) => ({ p: place(b), w: b.offsetWidth, h: b.offsetHeight, r: getComputedStyle(b).borderRadius, on: b.closest("[data-reveal]")?.hasAttribute("data-shown") ?? true }));
      at.forEach(({ p, w, h, r, on }, i) => {
        const pane = host.children[i] as HTMLElement;
        pane.style.left = `${p[0] - x0}px`;
        pane.style.top = `${p[1] - y0}px`;
        pane.style.width = `${w}px`;
        pane.style.height = `${h}px`;
        pane.style.borderRadius = r;
        pane.toggleAttribute("data-on", on);
      });
    };
    const ask = () => { raf ||= requestAnimationFrame(lay); };
    const size = new ResizeObserver(ask);
    size.observe(root);
    root.querySelectorAll(ON_CROWD).forEach((b) => size.observe(b));
    const shown = new MutationObserver(ask);
    shown.observe(root, { subtree: true, attributeFilter: ["data-shown"] });
    return () => { cancelAnimationFrame(raf); size.disconnect(); shown.disconnect(); };
  }, []);
  return <div ref={layer} aria-hidden className="cf-v2-frost" />;
}
