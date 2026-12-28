"use client";

import { useEffect, useRef, useState } from "react";
import { BotFace } from "./bot-face";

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
// across the gap from one side to the other, and it drops down to the next
// section as that one scrolls in. Where it stands is worked out from the scroll
// position alone, so scrolling back up plays the journey in reverse.
// The 3D library is downloaded only after the page is interactive; until then
// (or if the device can't do WebGL) the lighter CSS head is shown instead.
export function Buddy({ className = "" }: { className?: string }) {
  const slot = useRef<HTMLDivElement>(null); // the robot's place in the hero layout
  const wrap = useRef<HTMLDivElement>(null); // holds the canvas; positioned on screen every frame
  const canvas = useRef<HTMLCanvasElement>(null);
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
        return; // no WebGL: keep the CSS head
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

      let lastW = 0;
      let lastH = 0;
      let lastX = 0;
      let stop_ = -1; // which floor the robot is on (-1 = hero)
      let sayTimer = 0;
      let ex = 0;
      let ey = 0;
      let wave = 0;
      let walk = 0;
      let air = 0;
      let turn = 0;
      let frame = 0;

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const t = now / 1000;
        const vh = window.innerHeight;

        // --- Where on screen the robot is, from the scroll position alone ---
        const h = home.getBoundingClientRect();
        let x = h.left;
        let y = h.top;
        let w = h.width;
        let ht = h.height;
        let dropping = 0;
        let on = -1;

        if (floors.length) {
          const m = main.getBoundingClientRect();
          const small = window.innerWidth < 768;
          const fw = small ? 120 : 200; // robot size once it leaves the hero
          const fh = fw * 1.25;
          const left = m.left;
          const right = m.right - fw;
          const startRight = h.left + h.width / 2 > window.innerWidth / 2; // leave the hero on the side it stands on
          const side = (i: number) => ((i % 2 === 0) === startRight ? right : left); // i = how many crossings so far
          const tops = floors.map((f) => f.getBoundingClientRect().top);
          const feet = (top: number) => top - fh * 0.93; // canvas top that puts the feet on that line

          // Progress 0..1 of dropping onto floor i, then of walking across it. The first floor
          // is driven by how far the page has scrolled (on a tall screen it is already in view
          // at the top of the page); the rest by where the floor is on screen.
          const sy = window.scrollY;
          const drop = (i: number) => clamp01(i === 0 ? sy / (vh * 0.2) : (vh * 1.1 - tops[i]) / (vh * 0.18));
          const cross = (i: number) => clamp01(i === 0 ? (sy - vh * 0.2) / (vh * 0.4) : (vh * 0.92 - tops[i]) / (vh * 0.38));

          // The floor being approached or stood on is the last one that has started
          for (let i = 0; i < tops.length; i++) if (drop(i) > 0) on = i;
          if (on >= 0) {
            // Where it was on the previous stop (it may still be mid-crossing if that section is short)
            const fromX = on === 0 ? h.left + (h.width - fw) / 2 : mix(side(on - 1), side(on), cross(on - 1));
            const fromY = on === 0 ? h.top + h.height * 0.93 - fh * 0.93 : feet(tops[on - 1]);
            const d = drop(on);
            if (d < 1) {
              const e = d * d * (3 - 2 * d);
              x = mix(fromX, side(on), e);
              y = mix(fromY, feet(tops[on]), e);
              w = mix(on === 0 ? h.width : fw, fw, e);
              ht = w * 1.25;
              dropping = Math.sin(d * Math.PI);
            } else {
              x = mix(side(on), side(on + 1), cross(on));
              y = feet(tops[on]);
              w = fw;
              ht = fh;
            }
          }
        }

        if (w !== lastW || ht !== lastH) {
          el.style.width = `${w}px`;
          el.style.height = `${ht}px`;
          renderer.setSize(w, ht, false);
          camera.aspect = w / ht;
          camera.updateProjectionMatrix();
          lastW = w;
          lastH = ht;
        }
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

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

        const dx = x - lastX;
        lastX = x;
        if (y + ht < 0 || y > vh) return; // off screen: nothing to draw

        // --- Pose ---
        const stepping = !dropping && Math.abs(dx) > 0.15 ? 1 : 0;
        walk += (stepping - walk) * 0.2;
        air += (dropping - air) * 0.25;
        // Step phase comes from distance covered, so the feet match the ground instead of sliding
        const phase = (x * Math.PI * 5.05) / ht;
        const stride = Math.sin(phase) * walk;

        const cx = x + w / 2;
        const ddx = px - cx;
        const ddy = py - (y + ht * 0.3);
        const dist = Math.hypot(ddx, ddy) || 1;
        const reach = Math.min(1, dist / 300);
        const look = 1 - walk; // look where it is going while walking, at the pointer otherwise
        ex += ((ddx / dist) * reach * look - ex) * 0.12;
        ey += ((ddy / dist) * reach * look - ey) * 0.12;

        if (stepping) turn += (Math.sign(dx) * 1.15 - turn) * 0.2; // turn the body toward the direction of travel
        else turn += (0 - turn) * 0.12;
        robot.rotation.y = turn + ex * 0.22;
        head.rotation.set(ey * 0.38, ex * 0.6 - turn * 0.25, ex * -0.06);
        for (const eye of eyes) eye.scale.y = !calm && t % 4.5 > 4.38 ? 0.1 : 1; // blink
        for (const pupil of pupils) pupil.position.set(ex * 0.045, ey * -0.04, 0.05); // pupils glance at the pointer

        legs[0].rotation.x = stride * 0.6 - air * 0.5;
        legs[1].rotation.x = -stride * 0.6 - air * 0.9; // legs tuck while dropping
        wave += ((now < waveUntil && !stepping ? 1 : 0) - wave) * 0.1;
        armR.rotation.z = 0.25 + wave * (1.95 + Math.sin(t * 9) * 0.3) + air * 1.6;
        armR.rotation.x = stride * 0.5 * (1 - wave);
        armL.rotation.z = -0.25 - air * 1.6; // arms fly up while dropping
        armL.rotation.x = -stride * 0.5;
        robot.position.y = Math.abs(Math.sin(phase)) * 0.06 * walk;
        if (!calm) {
          robot.position.y += Math.sin(t * 1.6) * 0.04 * (1 - walk);
          chestGlow.color.setHex(GREEN).multiplyScalar(0.8 + Math.sin(t * 2.4) * 0.2);
        }
        renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(tick);
      setReady(true);

      stop = () => {
        cancelAnimationFrame(frame);
        clearTimeout(sayTimer);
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
      {!ready && <BotFace className="mx-auto mt-[22%] w-[62%]" />}
      {/* Fixed to the screen and moved by the animation loop; never blocks clicks on the page beneath */}
      <div ref={wrap} aria-hidden className="pointer-events-none fixed left-0 top-0 z-30">
        <canvas
          ref={canvas}
          className={`block size-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        />
        {say && (
          <span className="buddy-say absolute bottom-[92%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl bg-foreground px-3 py-1.5 text-xs font-semibold text-background shadow-lg">
            {say}
          </span>
        )}
      </div>
    </div>
  );
}
