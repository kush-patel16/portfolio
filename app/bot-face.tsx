"use client";

import { useEffect, useRef } from "react";

// A CSS-3D robot head that turns toward the pointer (no 3D library). On touch
// screens there is no pointer, so it looks toward the bottom of the screen and
// tracks as you scroll.
export function BotFace({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    let px = window.innerWidth / 2;
    let py = window.innerHeight;

    const look = () => {
      const r = el.getBoundingClientRect();
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 300); // turns less when the pointer is close
      el.style.setProperty("--ex", String((dx / dist) * reach));
      el.style.setProperty("--ey", String((dy / dist) * reach));
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      look();
    };

    look();
    window.addEventListener("pointermove", move);
    // The head moves on scroll while the pointer stays put, so re-aim then too
    window.addEventListener("scroll", look, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", look);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className={`bot relative aspect-square shrink-0 ${className}`}>
      <span className="bot-shadow" />
      <div className="bot-stage">
        <div className="bot-head">
          {/* Stacked copies behind the face give the head visible thickness when it turns */}
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span key={n} className="bot-depth" style={{ transform: `translateZ(${-n * 4.5}cqw)` }} />
          ))}
          <span className="bot-antenna" />
          <span className="bot-antenna-tip" />
          <span className="bot-ear left-[-6%]" />
          <span className="bot-ear right-[-6%]" />
          <span className="bot-shell" />
          <div className="bot-visor">
            <span className="bot-eye" />
            <span className="bot-eye" />
          </div>
          <span className="bot-mouth" />
        </div>
      </div>
    </div>
  );
}
