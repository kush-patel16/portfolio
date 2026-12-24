"use client";

import Lenis from "lenis";
import { useEffect } from "react";

// Inertia ("smooth") scrolling for the whole page, including the nav's anchor links.
export function SmoothScroll() {
  useEffect(() => {
    // Respect visitors who have asked their device for less motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
