"use client";

import { useEffect, useRef, useState } from "react";

// A simplified, animated picture of the support bot's n8n workflow. It plays one
// example message at a time through the same route the real workflow takes:
// chat widget → router → one of four branches → reply.

// Positions are on a 1000 × 460 board; the same numbers place the HTML nodes (as
// percentages) and draw the SVG wires between them.
const W = 1000;
const H = 460;
const IN = { x: 110, y: 230 };
const ROUTER = { x: 350, y: 230 };
const REPLY = { x: 890, y: 230 };
const BRANCH_X = 620;

const branches = [
  { id: "faq", y: 60, name: "FAQ", about: "Instant answer", icon: "M6 5h9a3 3 0 0 1 3 3v11H9a3 3 0 0 1-3-3zM10 10h4M10 14h3" },
  { id: "ai", y: 175, name: "AI answer", about: "From store content", icon: "M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z" },
  { id: "order", y: 290, name: "Orders", about: "Status and history", icon: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8" },
  { id: "human", y: 405, name: "A person", about: "Team gets an email", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0" },
] as const;

// Example messages. The last one is the path shown in the real chat screenshot.
const runs = [
  { ask: "Where is my order?", intent: "Order question", branch: "order", answer: "Order status sent" },
  { ask: "What is your return policy?", intent: "Matches an FAQ", branch: "faq", answer: "FAQ answer sent" },
  { ask: "Is this jacket waterproof?", intent: "Needs store knowledge", branch: "ai", answer: "AI answer sent" },
  { ask: "Talk to a person", intent: "Wants a human", branch: "human", answer: "Handed to the team" },
] as const;

const pct = (p: { x: number; y: number }) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` });
const wireIn = `M${IN.x} ${IN.y} H${ROUTER.x}`;
const wireTo = (y: number) => `M${ROUTER.x} ${ROUTER.y} C ${ROUTER.x + 130} ${ROUTER.y}, ${BRANCH_X - 130} ${y}, ${BRANCH_X} ${y}`;
const wireFrom = (y: number) => `M${BRANCH_X} ${y} C ${BRANCH_X + 130} ${y}, ${REPLY.x - 130} ${REPLY.y}, ${REPLY.x} ${REPLY.y}`;

function Node({
  at,
  name,
  about,
  icon,
  state,
  bubble,
  bubbleSide = "left",
  fresh = true,
}: {
  at: { x: number; y: number };
  name: string;
  about: string;
  icon: string;
  state: "idle" | "done" | "active" | "dim";
  bubble?: string;
  bubbleSide?: "left" | "right";
  fresh?: boolean; // is this the newest bubble? Older ones are hidden on phones, where nodes sit close together
}) {
  return (
    <div className={`flow-node flow-${state}`} style={pct(at)}>
      <div className="flow-tile">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={icon} />
        </svg>
        {bubble && (
          <span key={bubble} className={`flow-bubble ${bubbleSide === "left" ? "left-[70%]" : "right-[70%]"} ${fresh ? "" : "max-sm:hidden"}`}>
            {bubble}
          </span>
        )}
      </div>
      <p className="mt-2 text-[11px] font-medium leading-tight sm:text-sm">{name}</p>
      <p className="hidden text-xs text-muted sm:block">{about}</p>
    </div>
  );
}

export function WorkflowDemo() {
  const board = useRef<HTMLDivElement>(null);
  // step counts up forever: 5 phases per example (ask, route, branch, reply, hold)
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Reduced motion: show one finished example and stay still
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setStep(3));
      return () => cancelAnimationFrame(id);
    }
    let timer = 0;
    // Only play while the diagram is on screen
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(() => setStep((s) => s + 1), 1100);
    });
    io.observe(board.current!);
    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  }, []);

  const run = runs[Math.floor(step / 5) % runs.length];
  const phase = step % 5; // 0 ask · 1 router · 2 branch · 3 reply · 4 hold
  const wire = (from: number) => (phase < from ? "flow-wire" : phase === from ? "flow-wire flow-live" : "flow-wire flow-lit");
  const at = (from: number) => (phase < from ? "idle" : phase === from ? "active" : "done");

  return (
    <div
      ref={board}
      role="img"
      aria-label="Animated diagram of the support bot workflow: a shopper's message goes from the chat widget to a router, which sends it to an FAQ answer, an AI answer, an order lookup or a person, and then a reply goes back to the shopper."
      className="flow-board"
    >
      <p className="absolute right-4 top-4 z-10 rounded-full border border-line bg-background/60 px-3 py-1 font-mono text-[10px] text-muted sm:text-xs">
        Built with n8n
      </p>
      <div className="flow-stage" aria-hidden>
        {/* Wires stretch with the board; non-scaling strokes keep them the same thickness */}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path d={wireIn} className={wire(1)} />
          {branches.map((b) => (
            <g key={b.id}>
              <path d={wireTo(b.y)} className={b.id === run.branch ? wire(2) : "flow-wire"} />
              <path d={wireFrom(b.y)} className={b.id === run.branch ? wire(3) : "flow-wire"} />
            </g>
          ))}
        </svg>

        <Node
          at={IN}
          name="Chat widget"
          about="Shopper asks"
          icon="M5 6h14v10H10l-5 4z"
          state={phase === 0 ? "active" : "done"}
          bubble={run.ask}
          fresh={phase === 0}
        />
        <Node
          at={ROUTER}
          name="Router"
          about="Works out what they need"
          icon="M5 12h5M10 12c3 0 3-6 9-6M10 12c3 0 3 6 9 6M16 4l3 2-3 2M16 16l3 2-3 2"
          state={at(1)}
          bubble={phase >= 1 ? run.intent : undefined}
          fresh={phase < 3}
        />
        {branches.map((b) => (
          <Node key={b.id} at={{ x: BRANCH_X, y: b.y }} name={b.name} about={b.about} icon={b.icon} state={b.id === run.branch ? at(2) : phase >= 2 ? "dim" : "idle"} />
        ))}
        <Node
          at={REPLY}
          name="Reply"
          about="Back to the shopper"
          icon="M5 12l5 5 9-10"
          state={at(3)}
          bubble={phase >= 3 ? run.answer : undefined}
          bubbleSide="right"
        />
      </div>
    </div>
  );
}
