"use client";

import { useEffect, useRef, useState } from "react";
import { calendarTheme, isTheme, type Theme } from "./season-theme";

// Seasonal atmosphere over the whole site: a colour wash, a sky layer (sun,
// frost or cloud) and falling particles (leaves, snow or rain) on one canvas.
// The chosen season is also written to <html data-season>, which the styles and
// the robot's outfit (buddy.tsx) read.

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// A small off-screen picture, drawn once and stamped many times per frame
function sprite(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  const el = document.createElement("canvas");
  el.width = el.height = size;
  draw(el.getContext("2d")!, size);
  return el;
}

const softDot = () =>
  sprite(64, (c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.75)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  });

const leaf = (light: string, dark: string) =>
  sprite(96, (c, s) => {
    const a = s * 0.36;
    c.translate(s / 2, s * 0.44);
    const g = c.createLinearGradient(-a * 0.5, -a, a * 0.5, a);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -a);
    c.bezierCurveTo(a * 0.75, -a * 0.55, a * 0.62, a * 0.5, 0, a);
    c.bezierCurveTo(-a * 0.62, a * 0.5, -a * 0.75, -a * 0.55, 0, -a);
    c.fill();
    c.strokeStyle = "rgba(90,50,5,.55)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -a * 0.85);
    c.lineTo(0, a * 1.3); // midrib and stem
    for (const k of [-2, -1, 1, 2]) {
      c.moveTo(0, k * a * 0.25);
      c.lineTo((k % 2 ? 1 : -1) * a * 0.34, k * a * 0.25 - a * 0.16);
    }
    c.stroke();
  });

const glassDrop = () =>
  sprite(48, (c, s) => {
    const r = s / 2;
    const g = c.createRadialGradient(r * 0.7, r * 0.65, r * 0.08, r, r, r);
    g.addColorStop(0, "rgba(255,255,255,.9)");
    g.addColorStop(0.35, "rgba(190,215,250,.25)");
    g.addColorStop(1, "rgba(20,30,45,.4)");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(r, r, r * 0.86, r * 0.98, 0, 0, 7);
    c.fill();
  });

type P = { x: number; y: number; s: number; v: number; a: number; ph: number; k: number };

// Icons for the on/off button: a sun, a snowflake, a rain cloud
const ICONS: Record<Theme, string> = {
  summer: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  winter: "M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5",
  monsoon: "M7 15a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17.5 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3",
};

export function Season() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const snowman = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [on, setOn] = useState(true); // visitors can switch the effects off; the choice is remembered

  // --- Which season? ---
  useEffect(() => {
    let alive = true;
    const show = (t: Theme, remember = true) => {
      if (!alive) return;
      setTheme(t);
      if (remember) {
        try {
          localStorage.setItem("season", t);
        } catch {
          // private browsing: nothing to remember, the next visit just starts from the calendar
        }
      }
    };

    queueMicrotask(() => {
      try {
        if (alive && localStorage.getItem("season-effects") === "off") setOn(false);
      } catch {
        // private browsing: effects simply stay on
      }
    });

    // ?season=winter|summer|monsoon forces a look, for previewing
    const forced = new URLSearchParams(window.location.search).get("season");
    if (isTheme(forced)) {
      queueMicrotask(() => show(forced, false));
      return () => {
        alive = false;
      };
    }

    // The browser's own guess, used first and whenever the server cannot help.
    // shortcut: assumes India or the northern hemisphere from the time zone,
    // upgrade if southern-hemisphere visitors without a server answer matter.
    const byDate = () =>
      calendarTheme(new Date().getMonth(), /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 22 : 45);

    // Start from the season shown last time, so a refresh does not flash a different one
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("season");
    } catch {
      // ignore
    }
    queueMicrotask(() => show(isTheme(saved) ? saved : byDate()));

    const refresh = async () => {
      try {
        const res = await fetch("/api/season");
        const data = res.ok ? await res.json() : null;
        show(isTheme(data?.theme) ? data.theme : byDate());
      } catch {
        show(byDate());
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 30 * 60 * 1000); // follow the weather while the page stays open
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  // --- Tell the styles and the robot which season is showing (none when switched off) ---
  useEffect(() => {
    if (theme && on) document.documentElement.dataset.season = theme;
    else delete document.documentElement.dataset.season;
  }, [theme, on]);

  const toggle = () => {
    try {
      localStorage.setItem("season-effects", on ? "off" : "on");
    } catch {
      // private browsing: the switch still works for this visit
    }
    setOn(!on);
  };

  // --- Falling particles ---
  useEffect(() => {
    if (!theme || !on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // still tint only
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    let W = 0;
    let H = 0;
    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      el.width = W * dpr;
      el.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    // Fewer particles on smaller screens. Three depths: far (small, slow), middle, near (large, soft, fast).
    const amount = Math.min(1, Math.max(0.3, (W * H) / (1440 * 900)));
    const make = (n: number, depth: number, sMin: number, sMax: number, vMin: number, vMax: number, alpha: number): P[] =>
      Array.from({ length: Math.round(n * amount) }, () => ({
        x: rand(0, W + 200),
        y: rand(-H, H),
        s: rand(sMin, sMax),
        v: rand(vMin, vMax),
        a: alpha * rand(0.7, 1),
        ph: rand(0, 6.3),
        k: depth,
      }));

    let parts: P[] = [];
    const dot = softDot();
    let leaves: HTMLCanvasElement[] = [];
    let drop: HTMLCanvasElement | null = null;
    let drops: P[] = [];
    let ripples: { x: number; y: number; age: number }[] = [];
    // bumpy outline for settled snow, fixed so it does not shimmer
    const bumps = Array.from({ length: 64 }, () => rand(0.5, 1));

    if (theme === "winter") {
      parts = [...make(150, 0, 1.4, 2.6, 0.5, 1, 0.8), ...make(60, 1, 3, 5.5, 0.9, 1.6, 0.9), ...make(12, 2, 10, 20, 1.6, 2.4, 0.55)];
    } else if (theme === "summer") {
      leaves = [
        leaf("#ffd34d", "#e09a1c"),
        leaf("#f7a531", "#c96a12"),
        leaf("#e7c04a", "#a8861c"),
        leaf("#f08a2c", "#b04e12"),
        leaf("#d9b23a", "#8f7417"),
      ];
      parts = [...make(22, 0, 7, 11, 0.5, 0.9, 0.7), ...make(12, 1, 13, 20, 0.8, 1.3, 0.95), ...make(4, 2, 30, 44, 1.2, 1.8, 0.7)];
    } else {
      parts = [...make(260, 0, 16, 24, 13, 17, 0.3), ...make(90, 1, 34, 50, 19, 24, 0.42), ...make(14, 2, 90, 130, 28, 34, 0.2)];
      drop = glassDrop();
      drops = Array.from({ length: Math.round(16 * amount) }, () => ({ x: rand(0, W), y: rand(0, H), s: rand(4, 11), v: rand(0.05, 0.5), a: 1, ph: 0, k: 0 }));
    }

    // Snow settles on these, wherever they are on screen
    const ledges = theme === "winter" ? [...document.querySelectorAll<HTMLElement>("header, main a.bg-accent")] : [];

    // Winter: a snowman pops up out of the drift under the pointer when it comes near the bottom
    const man = snowman.current!;
    const peek = (e: PointerEvent) => {
      const near = theme === "winter" && e.clientY > window.innerHeight - 110;
      if (near && !man.classList.contains("up")) man.style.left = `${Math.min(Math.max(e.clientX, 40), window.innerWidth - 40)}px`;
      man.classList.toggle("up", near);
    };
    window.addEventListener("pointermove", peek);

    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(2.5, (now - last) / 16.7); // 1 = one 60 fps frame; capped so a stalled tab does not teleport everything
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);

      if (theme === "winter") {
        for (const p of parts) {
          p.y += p.v * dt;
          p.x += (Math.sin(t * 0.8 + p.ph) * 0.35 + 0.12) * (1 + p.k) * dt;
          if (p.y > H + 20) {
            p.y = -20;
            p.x = rand(0, W);
          }
          ctx.globalAlpha = p.a;
          ctx.drawImage(dot, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
        }
        ctx.globalAlpha = 1;
        // settled snow: a low bumpy mound along the top edge of each ledge
        for (const ledge of ledges) {
          const r = ledge.getBoundingClientRect();
          if (r.bottom < 0 || r.top > H || r.width < 40) continue;
          const inset = Math.min(r.height / 2, 26); // stay off the rounded corners
          const x0 = r.left + inset;
          const x1 = r.right - inset;
          const h = Math.min(9, r.height * 0.22);
          const g = ctx.createLinearGradient(0, r.top - h, 0, r.top + 3);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(1, "#cfe2f7");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x0, r.top + 2);
          const n = Math.max(3, Math.round((x1 - x0) / 48));
          for (let i = 0; i <= n; i++) ctx.lineTo(x0 + ((x1 - x0) * i) / n, r.top - h * bumps[i % 64] * Math.sin((Math.PI * (i + 0.5)) / (n + 1)) - 1);
          ctx.lineTo(x1, r.top + 2);
          ctx.fill();
        }
        // a drift along the bottom of the screen
        const dh = W < 640 ? 14 : 24;
        const g = ctx.createLinearGradient(0, H - dh * 2.2, 0, H);
        g.addColorStop(0, "rgba(240,247,255,0)");
        g.addColorStop(0.45, "rgba(240,247,255,.9)");
        g.addColorStop(1, "#ffffff");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, H - dh);
        for (let x = 0, i = 0; x <= W; x += 90, i++) ctx.quadraticCurveTo(x + 45, H - dh - dh * bumps[i % 64], x + 90, H - dh * (0.7 + bumps[(i + 7) % 64] * 0.4));
        ctx.lineTo(W, H);
        ctx.fill();
      } else if (theme === "summer") {
        parts.forEach((p, i) => {
          p.y += p.v * dt;
          p.ph += 0.02 * dt * (1 + p.k * 0.3);
          p.x += (Math.sin(p.ph) * 0.9 - 0.25) * (1 + p.k * 0.5) * dt; // flutter side to side, drifting left
          if (p.y > H + 60) {
            p.y = -60;
            p.x = rand(0, W + 200);
          }
          ctx.save();
          ctx.globalAlpha = p.a;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.ph * 0.9 + i);
          ctx.scale(Math.cos(p.ph * 1.7 + i), 1); // tumble: the leaf turns edge-on and back
          ctx.drawImage(leaves[i % leaves.length], -p.s, -p.s, p.s * 2, p.s * 2);
          ctx.restore();
        });
      } else {
        ctx.lineCap = "round";
        // each depth is one batch of lines, which keeps hundreds of streaks cheap
        for (const [k, width, color] of [
          [0, 0.9, "rgba(200,222,255,.3)"],
          [1, 1.4, "rgba(200,222,255,.42)"],
          [2, 3, "rgba(200,222,255,.2)"],
        ] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          for (const p of parts) {
            if (p.k !== k) continue;
            p.y += p.v * dt;
            p.x -= p.v * 0.24 * dt;
            if (p.y > H) {
              if (k === 1 && ripples.length < 24) ripples.push({ x: p.x, y: H - rand(4, 30), age: 0 });
              p.y = -p.s;
              p.x = rand(0, W + 300);
            }
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.s * 0.24, p.y + p.s);
          }
          ctx.stroke();
        }
        // splashes along the bottom
        ctx.lineWidth = 1;
        ripples = ripples.filter((r) => (r.age += 0.035 * dt) < 1);
        for (const r of ripples) {
          ctx.strokeStyle = `rgba(207,224,255,${0.5 * (1 - r.age)})`;
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, 4 + r.age * 14, 1.5 + r.age * 3, 0, 0, 7);
          ctx.stroke();
        }
        // drops on the glass creep down, then let go
        for (const d of drops) {
          d.y += d.v * dt * (d.s > 8 ? 2.2 : 1);
          if (d.y > H + 20) {
            d.y = -20;
            d.x = rand(0, W);
          }
          ctx.drawImage(drop!, d.x - d.s, d.y - d.s, d.s * 2, d.s * 2.2);
        }
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", peek);
      man.classList.remove("up");
      window.removeEventListener("resize", size);
      ctx.clearRect(0, 0, W, H);
    };
  }, [theme, on]);

  // Purely decorative, and never in the way of clicks (see "Seasons" in globals.css).
  // The layers are separate siblings, not wrapped in one box: the wash blends with
  // the page behind it, and a wrapper would cut it off from the page.
  return (
    <>
      <div className="season-layer season-sky" aria-hidden />
      <div className="season-layer season-sun" aria-hidden />
      <div className="season-layer season-wash" aria-hidden />
      <canvas ref={canvas} className="season-layer season-canvas" aria-hidden />
      <div ref={snowman} className="season-snowman" aria-hidden>
        <svg viewBox="0 0 40 52">
          <circle cx="20" cy="38" r="12" fill="#fff" />
          <circle cx="20" cy="20" r="8.5" fill="#fff" />
          <path d="M12 12.5h16M14.5 12V5h11v7" fill="#22262b" stroke="#22262b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 25.5q7.5 4 15 0" fill="none" stroke="#e0342f" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M25 26l2 8" stroke="#e0342f" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="17" cy="18.5" r="1.2" fill="#22262b" />
          <circle cx="23" cy="18.5" r="1.2" fill="#22262b" />
          <path d="M20 21l6 1.5-6 1z" fill="#f08a2c" />
          <circle cx="20" cy="34" r="1.2" fill="#22262b" />
          <circle cx="20" cy="40" r="1.2" fill="#22262b" />
        </svg>
      </div>
      {theme && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={on}
          aria-label={`${theme} effects`}
          title={on ? `Turn off ${theme} effects` : `Turn on ${theme} effects`}
          className="season-toggle"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={ICONS[theme]} />
            {!on && <path d="M4 4l16 16" />}
          </svg>
        </button>
      )}
    </>
  );
}
