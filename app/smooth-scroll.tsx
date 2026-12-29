"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Inertia ("smooth") scrolling for the whole site, including the nav's anchor links.
export function SmoothScroll() {
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const skip = useRef(true); // true = leave the scroll position alone for the next page change

  useEffect(() => {
    // Back and Forward should return to where the visitor was, not to the top
    const popped = () => (skip.current = true);
    window.addEventListener("popstate", popped);
    // Respect visitors who have asked their device for less motion
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lenis.current = new Lenis({ autoRaf: true, anchors: true });
    }
    return () => {
      window.removeEventListener("popstate", popped);
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  // A new page starts at its top (or at its #section). The smooth scroller keeps
  // its own position, so without this a new page opens wherever the last one was.
  useEffect(() => {
    if (skip.current) {
      skip.current = false; // first load, a refresh, or Back/Forward: the browser restores the position
      return;
    }
    // Wait two frames so the new page is laid out. Next.js can keep the previous page
    // in the document, hidden, so pick the section that is actually showing.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        const target = id ? [...document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`)].find((el) => el.offsetParent !== null) : null;
        if (lenis.current) {
          lenis.current.resize(); // the new page has a different length
          lenis.current.scrollTo(target ?? 0, { immediate: true, force: true });
        } else if (target) target.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
