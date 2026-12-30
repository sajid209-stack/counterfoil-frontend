"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

/** From one page of the website to the next: the old page dims as soon as its link is pressed, and the new one comes up out
 *  of the same dark (RevealRoot). The bars at the top and the bottom stay lit, so the site itself never blinks. */
export function Passage() {
  const path = usePathname();
  useLayoutEffect(() => { delete document.documentElement.dataset.leaving; }, [path]);
  useEffect(() => {
    let late = 0;
    const back = () => { clearTimeout(late); delete document.documentElement.dataset.leaving; };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || !to.pathname.startsWith("/website/") || to.pathname === location.pathname) return;
      document.documentElement.dataset.leaving = "";
      // Never leave anyone in the dark: if the page has not come by then, the old one is back.
      clearTimeout(late);
      late = window.setTimeout(back, 2500);
    };
    document.addEventListener("click", onClick, true);
    addEventListener("pageshow", back);
    return () => { back(); document.removeEventListener("click", onClick, true); removeEventListener("pageshow", back); };
  }, []);
  return null;
}
