import Image from "next/image";
import Link from "next/link";
import { MiniBot } from "./bot-face";
import { Buddy } from "./buddy";
import { ContactForm } from "./contact-form";
import { automation, moreRepos, projects, site } from "./site";
import { WorkflowDemo } from "./workflow-demo";

const nav = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const socials = [
  { label: "LinkedIn", href: site.linkedin },
  { label: "GitHub", href: site.github },
  { label: "WhatsApp", href: `https://wa.me/${site.whatsapp}` },
];

function External({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`transition hover:text-accent ${className}`}
    >
      {children} <span aria-hidden>↗</span>
    </a>
  );
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      {/* Floating pill header: stays on screen. Near-solid rather than blurred, because a live blur is redrawn on every scroll frame */}
      <header className="rise sticky top-4 z-20 mt-4 flex items-center justify-between rounded-full border border-line bg-background/90 py-2 pl-2 pr-2">
        <a href="#top" className="flex items-center gap-3">
          {/* KP monogram, transparent background. The same mark is the browser tab icon (app/icon.svg) */}
          <svg
            viewBox="0 0 48 40"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-3 h-7 w-auto"
            role="img"
            aria-label={`${site.name} logo`}
          >
            <path d="M7 5v30M7 22 21 5M12 17l10 18" stroke="currentColor" />
            <path d="M30 35V5h6a8.5 8.5 0 0 1 0 17h-6" stroke="var(--color-accent)" />
          </svg>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-medium">{site.name}</span>
            <span className="hidden text-xs text-muted sm:block">
              {site.role}
            </span>
          </span>
        </a>
        <nav className="flex items-center gap-1 text-sm">
          {nav.slice(0, -1).map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="rounded-full px-3 py-2 text-muted transition hover:bg-card hover:text-foreground sm:px-4"
            >
              {n.label}
            </a>
          ))}
          <a
            href="#contact"
            className="ml-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-4 py-2 font-medium text-background transition hover:bg-accent"
          >
            Let&apos;s talk <MiniBot />
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="relative flex min-h-[min(78vh,44rem)] flex-col justify-center gap-10 py-16 md:flex-row md:items-center md:justify-between">
          <div className="glow" aria-hidden />
          <Buddy className="order-first mt-6 w-40 md:order-last md:mt-0 md:w-64" />
          <div>
            <p className="rise mb-8 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-xs text-muted">
              <span className="size-2 rounded-full bg-accent" aria-hidden />
              Open to roles and freelance work
            </p>
            <h1 className="max-w-4xl text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {/* One span per word so the headline rises in word by word */}
              {site.headline.split(" ").map((w, i) => (
                <span key={i}>
                  <span
                    className="rise inline-block"
                    style={{ "--d": 150 + i * 90 } as React.CSSProperties}
                  >
                    {w}
                  </span>{" "}
                </span>
              ))}
            </h1>
            <p
              className="rise mt-8 max-w-xl text-lg text-muted"
              style={{ "--d": 800 } as React.CSSProperties}
            >
              {site.intro}
            </p>
            <div
              className="rise mt-10 flex flex-wrap items-center gap-6"
              style={{ "--d": 950 } as React.CSSProperties}
            >
              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-black transition hover:opacity-85"
              >
                See my work <MiniBot />
              </a>
              {socials.map((s) => (
                <External key={s.href} href={s.href}>
                  {s.label}
                </External>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="scroll-mt-24 py-20">
          <h2 className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">
            Selected work
          </h2>
          <div data-floor className="grid gap-6">
            {projects.map((p, i) => (
              <article
                key={p.title}
                // On desktop each card sticks slightly lower than the last, so they stack as you scroll
                className="project reveal grid overflow-hidden rounded-3xl bg-card md:sticky md:grid-cols-2"
                style={{ top: `${5.5 + i * 1.25}rem` }}
              >
                <div className="flex flex-col p-8 sm:p-10">
                  <p className="font-mono text-xs text-muted">
                    0{i + 1} · {p.kind}
                  </p>
                  <h3 className="mt-4 text-3xl font-medium tracking-tight sm:text-4xl">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-lg text-muted">{p.summary}</p>
                  <ul className="mt-6 grid gap-2 text-sm text-muted">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex gap-3">
                        <span style={{ color: p.color }} aria-hidden>
                          —
                        </span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-6 font-medium">
                    <Link href={`/tools/${p.slug}`} className="transition hover:text-accent">
                      Full details <span aria-hidden>→</span>
                    </Link>
                    {p.links.map((l) => (
                      <External key={l.href} href={l.href}>
                        {l.label}
                      </External>
                    ))}
                  </div>
                </div>
                {/* The whole picture is a link to the tool's own page */}
                <Link
                  href={`/tools/${p.slug}`}
                  aria-label={`${p.title}: full details`}
                  className="relative block min-h-64 overflow-hidden pl-8 pt-8 sm:pl-10 sm:pt-10"
                  style={{ background: p.color }}
                >
                  <Image
                    src={p.image}
                    alt={`${p.title} screenshot`}
                    sizes="(min-width: 768px) 900px, 100vw"
                    quality={95}
                    className="shot h-full w-full rounded-tl-2xl object-cover object-left-top"
                  />
                  {p.overlay && (
                    <Image
                      src={p.overlay}
                      alt={`${p.title} on a phone-sized screen`}
                      sizes="300px"
                      quality={95}
                      className="overlay-shot absolute bottom-4 right-4 h-[85%] w-auto rounded-2xl"
                    />
                  )}
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="reveal scroll-mt-24 py-20">
          <h2 className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">How they work</h2>
          <div data-floor className="grid gap-6 lg:grid-cols-3">
            {projects.map((p) => (
              <article key={p.title} className="rounded-3xl bg-card p-8">
                <h3 className="flex items-center gap-3 text-xl font-medium">
                  <span className="size-3 rounded-full" style={{ background: p.color }} aria-hidden />
                  {p.title}
                </h3>
                <ol className="mt-6 grid gap-5">
                  {p.steps.map((step, i) => (
                    <li key={step} className="flex gap-4 text-muted">
                      <span className="font-mono text-sm" style={{ color: p.color }} aria-hidden>
                        0{i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section id="automation" className="reveal scroll-mt-24 py-20">
          <h2 className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">Automation · n8n</h2>
          <div data-floor className="grid gap-10 md:grid-cols-2">
            <p className="text-3xl font-medium tracking-tight sm:text-4xl">{automation.title}</p>
            <p className="text-lg text-muted">{automation.intro}</p>
          </div>
          <div className="mt-10">
            <WorkflowDemo />
          </div>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {automation.steps.map((step, i) => (
              <li key={step.name}>
                <p className="font-mono text-sm text-accent">0{i + 1}</p>
                <p className="mt-2 font-medium">{step.name}</p>
                <p className="mt-2 text-sm text-muted">{step.about}</p>
              </li>
            ))}
          </ol>
          <details className="mt-8">
            <summary className="cursor-pointer text-sm text-muted transition hover:text-accent">
              See the real workflow in n8n
            </summary>
            <div className="mt-4 overflow-hidden rounded-3xl border border-line">
              <Image
                src={automation.image}
                alt="n8n workflow named Support – Chat Router: a webhook feeds a router that branches to FAQ, AI answer, order status, products, order history and hand-off, then builds a reply, logs it and sends an email alert"
                sizes="(min-width: 1152px) 1088px, 100vw"
                quality={95}
                className="w-full"
              />
            </div>
          </details>
        </section>

        <section id="more" className="reveal scroll-mt-24 py-20">
          <h2 className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">More on GitHub</h2>
          <ul data-floor className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {moreRepos.map((r) => (
              <li key={r.href}>
                <a
                  href={r.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-full flex-col rounded-3xl border border-line p-6 transition hover:-translate-y-1 hover:border-accent"
                >
                  <span className="flex justify-between gap-2 font-medium">
                    {r.name} <span aria-hidden>↗</span>
                  </span>
                  <span className="mt-3 text-sm text-muted">{r.about}</span>
                  <span className="mt-auto pt-6 font-mono text-xs text-muted">{r.lang}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="about"
          className="reveal scroll-mt-24 py-20"
        >
          <div className="max-w-3xl">
            <h2 className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">
              About
            </h2>
            <div data-floor className="grid gap-4 text-xl sm:text-2xl">
              {site.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* Skills: two tilted ribbons crossing in an X, sliding in opposite directions */}
        <section aria-label="Toolbox" className="ribbons">
          {[0, 1].map((r) => (
            <div key={r} className={`ribbon ${r ? "ribbon-b" : "ribbon-a"}`}>
              <div>
                {/* Repeated so the loop never shows a gap on wide screens; only the first copy is read aloud */}
                {[0, 1, 2, 3].map((n) => (
                  <ul key={n} aria-hidden={r === 1 || n > 0} className="flex">
                    {site.skills.map((s) => (
                      <li key={s} className="flex items-center whitespace-nowrap">
                        {s}
                        <span aria-hidden className="mx-6 text-[0.7em]">
                          ✦
                        </span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section
          id="contact"
          className="reveal grid scroll-mt-24 gap-10 py-20 md:grid-cols-2"
        >
          <div data-floor>
            <h2 className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">
              Contact
            </h2>
            <p className="text-4xl font-medium tracking-tight sm:text-5xl">
              Have a role or a project in mind? Let&apos;s talk.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-accent px-5 py-2.5 font-medium text-accent transition hover:bg-accent hover:text-black"
              >
                Chat on WhatsApp <MiniBot />
              </a>
              <a
                href={`mailto:${site.email}`}
                className="text-muted transition hover:text-accent"
              >
                {site.email}
              </a>
            </div>
          </div>
          <ContactForm />
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-8 text-sm text-muted">
        <p>© {site.name}</p>
        <div className="flex gap-6">
          {socials.map((s) => (
            <External key={s.href} href={s.href}>
              {s.label}
            </External>
          ))}
        </div>
      </footer>
    </div>
  );
}
