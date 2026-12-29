"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import poster from "@/public/buddy-poster.png";

const GREEN = 0x30d158;

// What the robot says when it arrives at each section (section id, line)
const LINES: Record<string, string> = {
  work: "These are my tools 👇",
  how: "Here's how they work",
  automation: "I build automations too",
  more: "More of my code",
  about: "A bit about me",
  contact: "Say hello 👋",
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// The full 3D robot. It starts in the hero, then travels down the page with the
// visitor: at the top of every section (elements marked data-floor) it walks
// across the gap from one side to the other, then goes down a staircase beside
// the content to the next section. Where there is no margin for stairs (phones,
// tablets, small laptops) it teleports between sections instead. Where it stands is worked out from the scroll
// position alone, so scrolling back up plays the journey in reverse.
// The 3D library is downloaded only after the page is interactive; until then
// (or if the device can't do WebGL) a still picture of the same robot is shown.
export function Buddy({ className = "" }: { className?: string }) {
  const slot = useRef<HTMLDivElement>(null); // the robot's place in the hero layout
  const wrap = useRef<HTMLDivElement>(null); // holds the canvas; positioned on screen every frame
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const [say, setSay] = useState("");

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;

    (async () => {
      const [THREE, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
      ]);
      if (cancelled || !wrap.current || !canvas.current) return;
      const el = wrap.current;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true });
      } catch {
        return; // no WebGL: keep the still picture
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // gives the metal something to reflect
      scene.environmentIntensity = 0.55; // a soft sheen, not a mirror
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 2.15, 8.8);
      camera.lookAt(0, 2.0, 0);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.7));
      const key = new THREE.DirectionalLight(0xffffff, 2.6);
      key.position.set(3, 6, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.radius = 6;
      Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 });
      scene.add(key);
      const rim = new THREE.PointLight(GREEN, 9, 20);
      rim.position.set(-3, 2, -3);
      scene.add(rim);

      const shell = new THREE.MeshStandardMaterial({ color: 0x2c2f34, metalness: 0.3, roughness: 0.58 });
      const joint = new THREE.MeshStandardMaterial({ color: 0x1d1f22, metalness: 0.6, roughness: 0.45 });
      const glass = new THREE.MeshStandardMaterial({ color: 0x050706, metalness: 0.9, roughness: 0.08 });
      // Unlit and outside tone mapping, so the green stays the exact site green instead of washing out
      const glow = new THREE.MeshBasicMaterial({ color: GREEN, toneMapped: false });
      const chestGlow = glow.clone(); // separate so only the chest pulses
      const blush = new THREE.MeshStandardMaterial({ color: 0xf46b5d, emissive: 0xf46b5d, emissiveIntensity: 0.25, roughness: 0.9 });

      const add = (parent: import("three").Object3D, geo: import("three").BufferGeometry, mat: import("three").Material, x = 0, y = 0, z = 0) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        parent.add(m);
        return m;
      };

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const robot = new THREE.Group();
      scene.add(robot);

      // Head
      const head = new THREE.Group();
      head.position.y = 2.75;
      robot.add(head);
      add(head, new RoundedBoxGeometry(1.7, 1.45, 1.35, 8, 0.5), shell);
      add(head, new RoundedBoxGeometry(1.28, 0.68, 0.3, 8, 0.15), glass, 0, 0.08, 0.56);
      // Eyes: a green iris with a dark pupil and two white catchlights, like light on a real eye
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0a3d1c, toneMapped: false });
      const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
      const pupils: import("three").Object3D[] = [];
      const eyes = [-0.27, 0.27].map((x) => {
        const eye = new THREE.Group();
        eye.position.set(x, 0.08, 0.7);
        head.add(eye);
        add(eye, new THREE.CapsuleGeometry(0.13, 0.12, 8, 24), glow).scale.z = 0.35;
        const pupil = new THREE.Group(); // pupil and catchlights move together
        pupil.position.z = 0.05;
        eye.add(pupil);
        add(pupil, new THREE.CircleGeometry(0.062, 24), pupilMat).castShadow = false;
        add(pupil, new THREE.CircleGeometry(0.03, 16), shine, 0.035, 0.05, 0.002).castShadow = false;
        add(pupil, new THREE.CircleGeometry(0.014, 12), shine, -0.03, -0.045, 0.002).castShadow = false;
        pupils.push(pupil);
        return eye;
      });
      for (const x of [-0.9, 0.9]) add(head, new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24), joint, x).rotation.z = Math.PI / 2;
      add(head, new THREE.CylinderGeometry(0.03, 0.03, 0.4, 12), joint, 0, 0.9);
      add(head, new THREE.SphereGeometry(0.1, 24, 24), glow, 0, 1.15);
      add(head, new THREE.TorusGeometry(0.11, 0.022, 8, 24, Math.PI), joint, 0, -0.42, 0.635).rotation.z = Math.PI; // smile
      // Cheeks are flattened spheres sunk into the head's curved surface, so they stay stuck on as it turns
      for (const x of [-0.52, 0.52]) {
        const cheek = add(head, new THREE.SphereGeometry(0.085, 24, 16), blush, x, -0.38, 0.605);
        cheek.scale.z = 0.3;
        cheek.rotation.y = x * 0.7;
        cheek.castShadow = false;
      }

      // Body
      add(robot, new THREE.CylinderGeometry(0.2, 0.24, 0.2, 24), joint, 0, 1.95);
      add(robot, new RoundedBoxGeometry(1.2, 1.05, 0.95, 8, 0.42), shell, 0, 1.38);
      add(robot, new THREE.TorusGeometry(0.2, 0.04, 12, 32), joint, 0, 1.45, 0.48);
      add(robot, new THREE.CircleGeometry(0.15, 32), chestGlow, 0, 1.45, 0.485);
      // Legs hang from a pivot at the hip so they can step
      const legs = [-0.3, 0.3].map((x) => {
        const hip = new THREE.Group();
        hip.position.set(x, 0.9, 0);
        robot.add(hip);
        add(hip, new THREE.CapsuleGeometry(0.16, 0.3, 8, 16), joint, 0, -0.35);
        add(hip, new RoundedBoxGeometry(0.46, 0.26, 0.62, 6, 0.12), shell, 0, -0.77, 0.1);
        return hip;
      });

      // Arms hang from a pivot at the shoulder so they can swing
      const arm = (x: number) => {
        const pivot = new THREE.Group();
        pivot.position.set(x, 1.72, 0);
        robot.add(pivot);
        add(pivot, new THREE.CapsuleGeometry(0.15, 0.55, 8, 16), shell, 0, -0.4);
        add(pivot, new THREE.SphereGeometry(0.19, 24, 24), joint, 0, -0.88);
        return pivot;
      };
      const armL = arm(-0.74);
      const armR = arm(0.74);
      armL.rotation.z = -0.25;

      // --- Seasonal outfit, switched by <html data-season> (set in season.tsx) ---
      // Winter: a knitted sweater with collar, cuffs and a chest patch
      const knit = new THREE.MeshStandardMaterial({ color: 0xb3342d, roughness: 1 });
      const cream = new THREE.MeshStandardMaterial({ color: 0xf1e6d0, roughness: 1 });
      const sweater = new THREE.Group();
      robot.add(sweater);
      add(sweater, new RoundedBoxGeometry(1.29, 0.9, 1.04, 8, 0.42), knit, 0, 1.4);
      add(sweater, new THREE.TorusGeometry(0.27, 0.09, 12, 28), cream, 0, 1.9).rotation.x = Math.PI / 2;
      add(sweater, new THREE.TorusGeometry(0.5, 0.07, 12, 40), cream, 0, 0.98).scale.set(1.14, 0.95, 1); // hem
      sweater.children[2].rotation.x = Math.PI / 2;
      add(sweater, new THREE.CircleGeometry(0.2, 32), cream, 0, 1.45, 0.525).castShadow = false;
      const sleeves = [armL, armR].map((pivot) => {
        const sleeve = new THREE.Group();
        pivot.add(sleeve);
        add(sleeve, new THREE.CapsuleGeometry(0.19, 0.4, 8, 16), knit, 0, -0.34);
        add(sleeve, new THREE.TorusGeometry(0.17, 0.06, 10, 24), cream, 0, -0.66).rotation.x = Math.PI / 2; // cuff
        return sleeve;
      });

      // Summer: beads of sweat that run down the sides of the head
      const water = new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.9 });
      const sweat = [
        { x: -0.74, from: 0.5, to: -0.4, at: 0 },
        { x: 0.74, from: 0.42, to: -0.45, at: 0.45 },
        { x: -0.46, from: -0.3, to: -0.62, at: 0.7 },
      ].map((d) => {
        const bead = add(head, new THREE.SphereGeometry(0.07, 14, 14), water, d.x);
        bead.castShadow = false;
        return { ...d, bead };
      });

      // Monsoon: a yellow raincoat with a hood. Every piece is fixed to the part it covers
      // (body, arms, head), so it stays put however the robot turns or walks.
      const slicker = new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.28, metalness: 0.05 });
      const raincoat = new THREE.Group();
      robot.add(raincoat);
      add(raincoat, new RoundedBoxGeometry(1.31, 1.16, 1.06, 8, 0.42), slicker, 0, 1.33);
      add(raincoat, new THREE.TorusGeometry(0.29, 0.1, 12, 28), slicker, 0, 1.92).rotation.x = Math.PI / 2; // collar
      for (const y of [1.62, 1.32, 1.02]) add(raincoat, new THREE.SphereGeometry(0.055, 12, 12), joint, 0, y, 0.535).castShadow = false; // buttons
      const coatSleeves = [armL, armR].map((pivot) => add(pivot, new THREE.CapsuleGeometry(0.195, 0.44, 8, 16), slicker, 0, -0.36));
      // The hood wraps the top, sides and back of the head and stops short of the face
      const hood = add(head, new RoundedBoxGeometry(2.02, 1.62, 1.32, 8, 0.55), slicker, 0, 0.06, -0.12);
      // Starts as a value no season has, so the very first frame hides every outfit that
      // does not belong (they are all built visible). Without it, "no season" matched the
      // starting value and nothing was hidden.
      let outfit: string | undefined = "unset";

      // Pointer tracking. Touch screens have no pointer, so it looks toward the
      // bottom of the screen.
      let px = window.innerWidth / 2;
      let py = window.innerHeight;
      const move = (e: PointerEvent) => {
        px = e.clientX;
        py = e.clientY;
      };
      window.addEventListener("pointermove", move);

      // Visitors who asked for reduced motion keep the robot standing in the hero
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let waveUntil = calm ? 0 : performance.now() + 3200; // greet on load
      const home = slot.current!;
      const main = home.closest("main")!;
      const floors = calm ? [] : [...document.querySelectorAll<HTMLElement>("[data-floor]")];

      // A pool of stair treads, reused for whichever staircase the robot is on
      const STEPS = 60;
      const treads = floors.length
        ? Array.from({ length: STEPS }, () => {
            const d = document.createElement("div");
            d.className = "buddy-step";
            home.appendChild(d);
            return d;
          })
        : [];
      const treadOn = new Array<boolean>(STEPS).fill(false);
      // The column of light for the teleport used where there is no room for stairs
      const beam = floors.length ? document.createElement("div") : null;
      if (beam) {
        beam.className = "buddy-beam";
        home.appendChild(beam);
      }

      const smooth = (n: number) => n * n * (3 - 2 * n);
      let lastW = 0;
      let lastCx = 0;
      let lastFw = 0;
      let stop_ = -1; // which floor the robot has reached (-1 = hero)
      let sayTimer = 0;
      let ex = 0;
      let ey = 0;
      let wave = 0;
      let walk = 0;
      let turn = 0;
      let frame = 0;
      let busy = 0; // eased "is it walking or stepping", so the head does not twitch on every step
      let qs = 0; // eased position on the current staircase, in treads
      let stairKey = -2; // which staircase qs belongs to
      let cxs = Number.NaN; // eased centre x
      let lift = 0; // leftover height from the last change of footing, eased away
      let footing = -99;
      let lastFeetDoc = 0;
      let lastSy = 0;
      let heading = 1; // 1 = scrolling down the page, -1 = back up
      let headingAcc = 0; // scroll travelled in one direction, so a stray pixel cannot flip the heading
      let facing = 0; // the turn it is easing toward
      let movedAt = 0; // when it last walked or stepped
      let lastSeen = 1; // how materialised it was last frame (teleport, small screens)

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const t = now / 1000;
        const vh = window.innerHeight;

        // --- Where the robot is, worked out from the scroll position alone. ---
        // Everything is measured on screen, then written relative to the hero slot, so
        // while the robot stands on a floor or a stair it is carried by the page's own
        // scrolling and cannot trail behind it.
        const h = home.getBoundingClientRect();
        let cx = h.left + h.width / 2; // centre of the robot
        let feet = h.top + h.height * 0.93; // the line its feet stand on
        let w = h.width;
        let on = -1; // last floor reached
        let hop = 0; // 0 → 1 → 0 while stepping from one stair to the next
        let lead = 0; // which leg leads on the stairs
        let pos = 0; // how many treads down the shown staircase the robot is
        let onStairs = false;
        const sy = window.scrollY;
        const dsy = sy - lastSy;
        lastSy = sy;
        if (dsy) {
          headingAcc = Math.sign(dsy) === Math.sign(headingAcc) ? headingAcc + dsy : dsy;
          if (Math.abs(headingAcc) > 6) heading = Math.sign(headingAcc);
        }
        let roomy = true; // is there page margin for the staircase to run beside the content?
        let seen = 1; // 0 = beamed away, 1 = fully here
        let shown: { k: number; a: number; gap: number; n: number; xAt: (f: number) => number; zig: (j: number) => number } | null = null;
        let fw = 0;

        if (floors.length) {
          const m = main.getBoundingClientRect();
          fw = Math.round(Math.min(200, Math.max(96, window.innerWidth * 0.14))); // robot size once it leaves the hero
          // The stairs need a margin beside the content. Without one (laptops, tablets, phones)
          // they would cover the text, so there the robot only walks across the gaps between
          // sections and reappears at the next one.
          roomy = Math.min(m.left, window.innerWidth - m.right) + 40 >= fw + 16;
          const tops = floors.map((f) => f.getBoundingClientRect().top);
          const heroFeet = feet;
          const heroC = cx;
          const startRight = cx > window.innerWidth / 2; // leave the hero on the side it stands on
          const isRight = (i: number) => (i % 2 === 0) === startRight; // which side crossing i starts from
          // On the left it stops clear of the section label that sits there
          const sideC = (i: number) => (isRight(i) ? m.right - fw / 2 : m.left + 176 + fw / 2);
          // Where crossing i starts and ends. With stairs it zig-zags down the page; without
          // them it reappears at each section, so it always goes left to right and comes to
          // rest on the right, away from the labels.
          const fromC = (i: number) => (roomy ? sideC(i) : m.left + fw / 2);
          const toC = (i: number) => (roomy ? sideC(i + 1) : m.right - fw / 2);
          // Stairs run down beside the content, as far out in the page margin as fits
          const colC = (i: number) =>
            isRight(i) ? Math.min(window.innerWidth - 8, m.right + 12 + fw) - fw / 2 : Math.max(8, m.left - 12 - fw) + fw / 2;

          // A floor is crossed while it rises from `start` to `start - span` on screen
          const pin = vh * 0.72;
          const span = Math.min(vh * 0.3, 240);
          const heroDoc = heroFeet + sy; // hero feet line with scrolling removed
          const pin0 = Math.max(pin, heroDoc);
          const start0 = Math.min(pin0, (tops[0] + sy + heroDoc) / 2); // where the first floor is when the robot lands on it
          const start = (i: number) => (i === 0 ? start0 : pin);

          if (tops[0] <= start0) on = 0;
          for (let i = 1; i < tops.length; i++) if (on === i - 1 && tops[i] <= pin) on = i;

          // The staircase from stop k down to stop k + 1 (k = -1 is the hero)
          const stairsFrom = (k: number) => {
            const a = k < 0 ? heroFeet : tops[k];
            const b = tops[k + 1];
            const n = Math.min(STEPS, Math.max(2, Math.round((b - a) / (fw * 0.32))));
            const c0 = k < 0 ? heroC : sideC(k + 1);
            const c1 = sideC(k + 1);
            const col = colC(k + 1);
            // swing out to the margin at the top, back in to the next floor at the bottom
            const xAt = (f: number) => mix(mix(c0, col, smooth(clamp01(f * 5))), c1, smooth(clamp01((f - 0.8) * 5)));
            const zig = (j: number) => (j <= 0 || j >= n ? 0 : (j % 2 ? 1 : -1) * fw * 0.06); // treads alternate slightly
            return { k, a, b, n, gap: (b - a) / n, xAt, zig };
          };

          if (on >= 0 && tops[on] >= start(on) - span) {
            // Walking across this floor
            cx = mix(fromC(on), toC(on), clamp01((start(on) - tops[on]) / span));
            feet = tops[on];
            w = fw;
            if (roomy) shown = stairsFrom(on - 1);
            pos = shown ? shown.n : 0;
          } else if (!roomy) {
            // No room for stairs, so it teleports. Both halves follow the scroll, so
            // scrolling back up plays them in reverse.
            const arriving = on + 1 < tops.length ? clamp01((start(on + 1) + 110 - tops[on + 1]) / 110) : 0;
            if (arriving > 0) {
              // beaming in at the start of the next section as it comes up the screen
              feet = tops[on + 1];
              cx = fromC(on + 1);
              w = fw;
              seen = arriving;
            } else if (on < 0) {
              seen = 1 - clamp01(sy / 120); // beams out of the hero as the page starts to move
            } else {
              // beaming out where it finished the last crossing (the final section keeps it)
              feet = tops[on];
              cx = toC(on);
              w = fw;
              if (on + 1 < tops.length) seen = 1 - clamp01((start(on) - span - tops[on]) / 90);
            }
          } else if (on + 1 < tops.length) {
            // Going down the stairs to the next floor. The target line moves down the screen
            // until it reaches `pin`, then holds there while the page scrolls past.
            const st = stairsFrom(on);
            const line = Math.min(st.b, on < 0 ? pin0 : pin, on < 0 ? heroFeet + 2 * sy : 2 * (start(on) - span) - st.a);
            const q = Math.min(st.n, Math.max(0, (line - st.a) / st.gap));
            if (stairKey !== on) {
              stairKey = on;
              qs = q;
            }
            qs += (q - qs) * 0.2; // ease toward the scroll position so wheel bursts become even steps
            const idx = Math.min(st.n - 1, Math.floor(qs));
            const e = smooth(clamp01((qs - idx - 0.15) / 0.85)); // settle briefly on each tread, then step to the next
            const f = (idx + e) / st.n;
            feet = st.a + (idx + e) * st.gap;
            cx = st.xAt(f) + mix(st.zig(idx), st.zig(idx + 1), e);
            w = on < 0 ? mix(h.width, fw, f) : fw;
            hop = Math.sin(e * Math.PI);
            lead = idx % 2;
            shown = st;
            pos = idx + e;
            onStairs = true;
          } else {
            // Past the last crossing: stay at the end of the last floor
            feet = tops[on];
            cx = toC(on);
            w = fw;
            if (roomy) shown = stairsFrom(on - 1);
            pos = shown ? shown.n : 0;
          }
        }

        if (seen === 0) cxs = cx; // while beamed away it moves to the next spot unseen

        // Smooth out the two things that would otherwise snap: sideways position, and the
        // small height difference when it changes footing (stair ↔ floor). Height on a floor
        // or tread is left alone so the page's own scrolling carries it.
        if (Number.isNaN(cxs) || Math.abs(cx - cxs) > 400) cxs = cx;
        cxs += (cx - cxs) * 0.3;
        cx = cxs;
        const nowFooting = on * 2 + (onStairs ? 1 : 0);
        if (nowFooting !== footing) {
          const gapY = lastFeetDoc - (feet + sy);
          lift = footing !== -99 && Math.abs(gapY) < 160 ? gapY : 0;
          footing = nowFooting;
        }
        lift *= 0.8;
        feet += lift;
        lastFeetDoc = feet + sy;
        const ht = w * 1.25;
        const x = cx - w / 2;
        const y = feet - ht * 0.93; // canvas top that puts the feet on that line

        // The drawing area is larger than the robot's own box (extra at the sides and top),
        // so nothing it wears or waves is cut off at the edge. The robot
        // itself stays the same size and in the same place.
        const padX = w * 0.4;
        const padTop = ht * 0.18;
        if (w !== lastW) {
          el.style.width = `${w + padX * 2}px`;
          el.style.height = `${ht + padTop}px`;
          renderer.setSize(w + padX * 2, ht + padTop, false);
          camera.aspect = w / ht;
          camera.setViewOffset(w, ht, -padX, -padTop, w + padX * 2, ht + padTop);
          lastW = w;
        }
        el.style.transform = `translate3d(${x - padX - h.left}px, ${y - padTop - h.top}px, 0)`;
        // Keep the speech bubble centred over the robot, but never off the side of the screen
        if (bubble.current) {
          const bw = bubble.current.offsetWidth;
          const left = Math.min(Math.max(cx - bw / 2, 8), document.documentElement.clientWidth - 8 - bw);
          bubble.current.style.left = `${left - (x - padX)}px`;
        }

        // Treads fade in near the robot and out as it walks away from the staircase
        if (treads.length) {
          const sw = fw * 0.62;
          if (fw !== lastFw) {
            for (const tr of treads) tr.style.width = `${sw}px`;
            lastFw = fw;
          }
          for (let i = 0; i < STEPS; i++) {
            const j = i + 1;
            let op = 0;
            if (shown && j < shown.n) {
              // Show the tread underfoot and the next two in the direction of travel
              const ahead = (j - pos) * heading;
              op = clamp01((ahead + 0.7) / 0.4) * clamp01((2.6 - ahead) / 0.4);
              if (shown.k < 0) op *= clamp01(pos * 3); // no stairs under the hero until it sets off
              if (op > 0) {
                const ty = shown.a + j * shown.gap;
                const tx = shown.xAt(j / shown.n) + shown.zig(j);
                treads[i].style.transform = `translate3d(${tx - sw / 2 - h.left}px, ${ty - h.top}px, 0)`;
              }
            }
            if (op > 0 || treadOn[i]) treads[i].style.opacity = String(op);
            treadOn[i] = op > 0;
          }
        }

        // Arriving at a new section: say its line and wave
        if (on !== stop_) {
          stop_ = on;
          const line = on >= 0 ? (LINES[floors[on].closest("section")?.id ?? ""] ?? "") : "";
          setSay(line);
          clearTimeout(sayTimer);
          if (line) {
            waveUntil = now + 2200;
            sayTimer = window.setTimeout(() => setSay(""), 4500);
          }
        }

        const dx = cx - lastCx;
        lastCx = cx;
        // Teleport look: the body is revealed from the feet up through thinning scan lines
        // (the --v mask in the stylesheet), flickers like a hologram, and stands in a beam.
        if (seen !== lastSeen || seen < 1) {
          el.style.setProperty("--v", String(seen));
          el.classList.toggle("buddy-tp", seen < 1);
          el.style.visibility = seen === 0 ? "hidden" : "visible";
          el.style.filter = seen < 1 ? `brightness(${1 + (1 - seen) * (1.2 + Math.sin(t * 38) * 0.5)})` : "";
          if (beam) {
            const bw = w * 0.9;
            beam.style.width = `${bw}px`;
            beam.style.height = `${ht * 1.25}px`;
            beam.style.transform = `translate3d(${cx - bw / 2 - h.left}px, ${feet - ht * 1.25 - h.top}px, 0)`;
            beam.style.opacity = String(Math.sin(seen * Math.PI)); // brightest mid-teleport
            beam.style.setProperty("--v", String(seen));
          }
          lastSeen = seen;
        }
        if (y + ht < 0 || y > vh || seen === 0) return; // off screen or beamed away: nothing to draw

        // --- Pose ---
        const striding = !hop && Math.abs(dx) > 0.15 ? 1 : 0;
        walk += (striding - walk) * 0.2;
        // Step phase comes from distance covered, so the feet match the ground instead of sliding
        const phase = (cx * Math.PI * 5.05) / ht;
        const stride = Math.sin(phase) * walk;

        const ddx = px - cx;
        const ddy = py - (y + ht * 0.3);
        const dist = Math.hypot(ddx, ddy) || 1;
        const reach = Math.min(1, dist / 300);
        busy += ((striding || hop > 0.05 ? 1 : 0) - busy) * 0.08;
        const look = 1 - busy; // watch where it is going while moving, the pointer otherwise
        const down = onStairs ? (heading > 0 ? 0.35 : -0.25) * busy : 0; // look down the stairs going down, up them going up
        ex += ((ddx / dist) * reach * look - ex) * 0.1;
        ey += ((ddy / dist) * reach * look + down - ey) * 0.1;

        // Like a person, it always faces the way it is going: sideways along a floor,
        // toward the viewer down the stairs, and turned right around to climb back up.
        // It keeps that facing for a moment after it stops, so pauses between wheel
        // notches do not make it spin back and forth.
        if (striding) {
          facing = Math.sign(dx) * 1.15;
          movedAt = now;
        } else if (hop > 0.05) {
          facing = heading < 0 ? (turn < 0 ? -Math.PI : Math.PI) : 0;
          movedAt = now;
        } else if (now - movedAt > 900) {
          facing = 0;
        }
        turn += (facing - turn) * 0.12;
        robot.rotation.y = turn + ex * 0.22;
        head.rotation.set(ey * 0.38, ex * 0.6 - Math.sin(turn) * 0.3, ex * -0.06);
        for (const eye of eyes) eye.scale.y = !calm && t % 4.5 > 4.38 ? 0.1 : 1; // blink
        for (const pupil of pupils) pupil.position.set(ex * 0.045, ey * -0.04, 0.05); // pupils glance at the pointer

        // On the stairs the leading leg reaches forward and down; on a floor the legs stride
        legs[0].rotation.x = stride * 0.6 - hop * (lead === 0 ? 0.75 : 0.15);
        legs[1].rotation.x = -stride * 0.6 - hop * (lead === 1 ? 0.75 : 0.15);
        wave += ((now < waveUntil && !striding && !hop ? 1 : 0) - wave) * 0.1;
        armR.rotation.z = 0.25 + wave * (1.95 + Math.sin(t * 9) * 0.3) + hop * 0.3;
        armR.rotation.x = (stride * 0.5 + hop * (lead ? -0.4 : 0.4)) * (1 - wave);
        armL.rotation.z = -0.25 - hop * 0.3; // arms lift a little for balance
        armL.rotation.x = -stride * 0.5 + hop * (lead ? 0.4 : -0.4);
        robot.position.y = Math.abs(Math.sin(phase)) * 0.06 * walk + hop * 0.16;
        // Dress for the season
        const season = document.documentElement.dataset.season;
        if (season !== outfit) {
          outfit = season;
          sweater.visible = season === "winter";
          for (const sleeve of sleeves) sleeve.visible = season === "winter";
          for (const d of sweat) d.bead.visible = season === "summer";
          raincoat.visible = hood.visible = season === "monsoon";
          for (const sleeve of coatSleeves) sleeve.visible = season === "monsoon";
        }
        if (season === "summer") {
          for (const d of sweat) {
            const run = (t * 0.32 + d.at) % 1; // 0 → 1 as the bead slides down, then it starts again
            const y = d.from + (d.to - d.from) * run * run;
            // keep the bead on the head's rounded surface
            const z = 0.175 + Math.sqrt(Math.max(0.01, 0.25 - (Math.abs(d.x) - 0.35) ** 2 - Math.max(0, Math.abs(y) - 0.225) ** 2));
            d.bead.position.set(d.x, y, z + 0.02);
            const grow = Math.min(1, run * 5) * (run > 0.85 ? (1 - run) / 0.15 : 1); // swell at the top, thin out at the end
            d.bead.scale.set(0.8 * grow, 1.3 * grow, 0.8 * grow);
          }
        }
        if (!calm) {
          robot.position.y += Math.sin(t * 1.6) * 0.04 * (1 - walk) * (1 - hop);
          chestGlow.color.setHex(GREEN).multiplyScalar(0.8 + Math.sin(t * 2.4) * 0.2);
        }
        renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(tick);
      setReady(true);

      stop = () => {
        cancelAnimationFrame(frame);
        clearTimeout(sayTimer);
        for (const tr of treads) tr.remove();
        beam?.remove();
        window.removeEventListener("pointermove", move);
        pmrem.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <div ref={slot} className={`relative aspect-[4/5] shrink-0 ${className}`}>
      {/* Still of the same robot, in place from the first paint, so nothing else ever flashes
          while the 3D version loads. It fades out as the live robot fades in. */}
      <Image
        src={poster}
        alt=""
        priority
        sizes="(min-width: 768px) 256px, 160px"
        className={`absolute inset-0 size-full transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      {/* Moved by the animation loop, relative to this slot; never blocks clicks, and passes under the header */}
      <div ref={wrap} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform">
        <canvas
          ref={canvas}
          className={`block size-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        />
        {say && (
          <span ref={bubble} className="buddy-say absolute bottom-[79%] whitespace-nowrap rounded-2xl bg-foreground px-3 py-1.5 text-xs font-semibold text-background shadow-lg">
            {say}
          </span>
        )}
      </div>
    </div>
  );
}
