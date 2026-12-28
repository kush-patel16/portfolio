"use client";

import { useEffect, useRef, useState } from "react";
import { BotFace } from "./bot-face";

const GREEN = 0x30d158;

// What the robot says when each section scrolls into view (section id, line)
const LINES = [
  ["work", "These are my tools 👇"],
  ["how", "Here's how they work"],
  ["automation", "I build automations too"],
  ["more", "More of my code"],
  ["about", "A bit about me"],
  ["contact", "Say hello 👋"],
];

// The full 3D robot. It starts in the hero; once the hero scrolls away it docks
// in the bottom-right corner and follows the visitor down the page. The 3D
// library is downloaded only after the page is interactive; until then (or if
// the device can't do WebGL) the lighter CSS head is shown instead.
export function Buddy({ className = "" }: { className?: string }) {
  const slot = useRef<HTMLDivElement>(null); // the robot's place in the hero layout
  const wrap = useRef<HTMLDivElement>(null); // holds the canvas; moves to the corner when docked
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [docked, setDocked] = useState(false);
  const [say, setSay] = useState("");
  const [aside, setAside] = useState(false); // stepped out of the way of the contact form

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

      // Pointer tracking: -1..1 from the robot toward the pointer. Touch screens
      // have no pointer, so it looks toward the bottom of the screen.
      let px = window.innerWidth / 2;
      let py = window.innerHeight;
      const move = (e: PointerEvent) => {
        px = e.clientX;
        py = e.clientY;
      };
      window.addEventListener("pointermove", move);

      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let waveUntil = calm ? 0 : performance.now() + 3200; // greet on load
      const greet = () => {
        if (!calm) waveUntil = performance.now() + 2200;
      };
      el.addEventListener("pointerenter", greet);
      el.addEventListener("pointermove", greet);

      // Corner companion: dock when the hero slot leaves the screen, walk while
      // the page scrolls, and say a line as each section arrives. Visitors who
      // asked for reduced motion keep the robot in the hero.
      let walkUntil = 0;
      let line = "";
      let sayTimer = 0;
      const onScroll = () => {
        walkUntil = performance.now() + 220;
        // Never sit on top of the contact form: step aside while it is under the corner
        const form = document.querySelector("#contact form")?.getBoundingClientRect();
        setAside(!!form && form.right > window.innerWidth - 130 && form.top < window.innerHeight && form.bottom > window.innerHeight - 160);
        let current = "";
        for (const [id, text] of LINES) {
          const top = document.getElementById(id)?.getBoundingClientRect().top;
          if (top !== undefined && top < window.innerHeight * 0.55) current = text;
        }
        if (current === line) return;
        line = current;
        setSay(current);
        greet();
        clearTimeout(sayTimer);
        sayTimer = window.setTimeout(() => setSay(""), 4500);
      };
      const dock = new IntersectionObserver(([entry]) => setDocked(!entry.isIntersecting));
      if (!calm && slot.current) {
        dock.observe(slot.current);
        window.addEventListener("scroll", onScroll, { passive: true });
      }

      const resize = () => {
        renderer.setSize(el.clientWidth, el.clientHeight, false);
        camera.aspect = el.clientWidth / el.clientHeight;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // Only draw while the robot is on screen
      let visible = true;
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      io.observe(el);

      let ex = 0;
      let ey = 0;
      let wave = 0;
      let walk = 0;
      let frame = 0;
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (!visible) return;
        const t = now / 1000;

        const r = el.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height * 0.3);
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / 300);
        ex += ((dx / dist) * reach - ex) * 0.12; // ease toward the target
        ey += ((dy / dist) * reach - ey) * 0.12;

        head.rotation.set(ey * 0.38, ex * 0.6, ex * -0.06);
        robot.rotation.y = ex * 0.22;
        for (const eye of eyes) eye.scale.y = !calm && t % 4.5 > 4.38 ? 0.1 : 1; // blink
        for (const pupil of pupils) pupil.position.set(ex * 0.045, ey * -0.04, 0.05); // pupils glance at the pointer

        wave += ((now < waveUntil ? 1 : 0) - wave) * 0.1;
        armR.rotation.z = 0.25 + wave * (1.95 + Math.sin(t * 9) * 0.3);
        walk += ((now < walkUntil ? 1 : 0) - walk) * 0.15;
        legs.forEach((leg, i) => (leg.rotation.x = Math.sin(t * 13 + i * Math.PI) * 0.55 * walk)); // alternate steps
        if (!calm) {
          robot.position.y = Math.sin(t * 1.6) * 0.04 + Math.abs(Math.sin(t * 13)) * 0.05 * walk;
          armL.rotation.z = -0.25 + Math.sin(t * 1.6) * 0.05;
          armL.rotation.x = Math.sin(t * 13) * 0.4 * walk;
          chestGlow.color.setHex(GREEN).multiplyScalar(0.8 + Math.sin(t * 2.4) * 0.2);
        }
        renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(tick);
      setReady(true);

      stop = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", move);
        el.removeEventListener("pointerenter", greet);
        el.removeEventListener("pointermove", greet);
        window.removeEventListener("scroll", onScroll);
        clearTimeout(sayTimer);
        dock.disconnect();
        ro.disconnect();
        io.disconnect();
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
      <div
        ref={wrap}
        className={
          docked && ready
            ? `buddy-dock fixed bottom-3 right-3 z-30 h-[7.5rem] w-24 transition-opacity duration-300 sm:h-36 sm:w-28 ${aside ? "pointer-events-none opacity-0" : ""}`
            : "absolute inset-0"
        }
      >
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 size-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        />
        {docked && ready && (
          <>
            {say && (
              <span
                aria-hidden
                className="buddy-say absolute bottom-[58%] right-[88%] whitespace-nowrap rounded-2xl rounded-br-sm bg-foreground px-3 py-1.5 text-xs font-semibold text-background shadow-lg"
              >
                {say}
              </span>
            )}
            <a href="#contact" aria-label="Contact me" className="absolute inset-0 rounded-3xl" />
          </>
        )}
      </div>
    </div>
  );
}
