import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MiniBot } from "../bot-face";
import { projects, site } from "../site";
import { details } from "../tool-details";
import { WorkflowDemo } from "../workflow-demo";

// Shared by the three tool pages (app/tools/<slug>/page.tsx). Each of those is a
// fixed page that passes its own slug, so nothing has to be read from the
// address and every page is fully prebuilt.
export function toolMetadata(slug: string): Metadata {
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.title} — ${site.name}`, description: p.summary } : {};
}

const label = "mb-8 font-mono text-xs uppercase tracking-widest text-muted";

export function ToolPage({ slug }: { slug: string }) {
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  const d = details[slug];
  if (!p || !d) notFound();
  const next = projects[(i + 1) % projects.length];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <header className="sticky top-4 z-20 mt-4 flex items-center justify-between rounded-full border border-line bg-background/90 py-2 pl-2 pr-2">
        <Link href="/" className="flex items-center gap-3" aria-label={`${site.name}, home`}>
          <svg viewBox="0 0 48 40" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="ml-3 h-7 w-auto" aria-hidden>
            <path d="M7 5v30M7 22 21 5M12 17l10 18" stroke="currentColor" />
            <path d="M30 35V5h6a8.5 8.5 0 0 1 0 17h-6" stroke="var(--color-accent)" />
          </svg>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-medium">{site.name}</span>
            <span className="block text-xs text-muted">{site.role}</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/#work" className="rounded-full px-3 py-2 text-muted transition hover:bg-card hover:text-foreground sm:px-4">
            <span aria-hidden>←</span> All work
          </Link>
          <Link
            href="/#contact"
            className="ml-1 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-4 py-2 font-medium text-background transition hover:bg-accent"
          >
            Let&apos;s talk <MiniBot />
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="grid items-center gap-10 py-16 md:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: p.color }}>
              {p.kind}
            </p>
            <h1 className="mt-4 text-5xl font-medium tracking-tight sm:text-6xl">{p.title}</h1>
            <p className="mt-4 text-2xl text-muted">{p.summary}</p>
            <p className="mt-6 text-lg">{d.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              {p.links.map((l, n) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className={
                    n === 0
                      ? "inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-black transition hover:opacity-85"
                      : "font-medium transition hover:text-accent"
                  }
                >
                  {l.label} <span aria-hidden>↗</span>
                </a>
              ))}
              {p.links.length === 0 && (
                <Link href="/#contact" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-black transition hover:opacity-85">
                  Ask about it <MiniBot />
                </Link>
              )}
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl pl-6 pt-6 sm:pl-10 sm:pt-10" style={{ background: p.color }}>
            <Image src={p.image} alt={`${p.title} screenshot`} priority sizes="(min-width: 768px) 560px, 100vw" quality={95} className="rounded-tl-2xl shadow-2xl" />
          </div>
        </section>

        {/* Why */}
        <section className="reveal py-16">
          <h2 className={label}>Why it is useful</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {d.why.map((w) => (
              <li key={w.name} className="rounded-3xl bg-card p-8">
                <span className="block size-3 rounded-full" style={{ background: p.color }} aria-hidden />
                <p className="mt-5 text-xl font-medium">{w.name}</p>
                <p className="mt-3 text-muted">{w.about}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Features */}
        <section className="reveal py-16">
          <h2 className={label}>All {d.features.length} features</h2>
          <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {d.features.map((f, n) => (
              <li key={f.name} className="flex gap-4">
                <span className="font-mono text-sm" style={{ color: p.color }} aria-hidden>
                  {String(n + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-medium">{f.name}</span>
                  <span className="mt-1 block text-sm text-muted">{f.about}</span>
                </span>
              </li>
            ))}
          </ul>
          {d.worksWith && (
            <div className="mt-12">
              <p className="font-mono text-xs uppercase tracking-widest text-muted">{d.worksWith.label}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {d.worksWith.items.map((item) => (
                  <li key={item} className="rounded-full bg-card px-4 py-2 text-sm">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* How it works */}
        <section className="reveal py-16">
          <h2 className={label}>How it works</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {p.steps.map((step, n) => (
              <li key={step} className="rounded-3xl border border-line p-8">
                <span className="font-mono text-3xl" style={{ color: p.color }} aria-hidden>
                  0{n + 1}
                </span>
                <p className="mt-4 text-lg">{step}</p>
              </li>
            ))}
          </ol>
          {d.workflow && (
            <div className="mt-10">
              <WorkflowDemo />
            </div>
          )}
        </section>

        {/* Get it */}
        <section className="reveal py-16">
          <h2 className={label}>{d.get.title}</h2>
          <div className="grid gap-10 rounded-3xl bg-card p-8 sm:p-10 md:grid-cols-2">
            <div>
              <p className="text-2xl font-medium tracking-tight">{d.get.about}</p>
              {d.get.note && <p className="mt-6 text-sm text-muted">{d.get.note}</p>}
              {d.get.contact && (
                <Link href="/#contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-black transition hover:opacity-85">
                  Get in touch <MiniBot />
                </Link>
              )}
            </div>
            {d.get.steps.length > 0 && (
              <div>
                <ol className="grid gap-4">
                  {d.get.steps.map((step, n) => (
                    <li key={step} className="flex gap-4">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs text-black" style={{ background: p.color }} aria-hidden>
                        {n + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                {/* tabIndex lets keyboard users scroll a long command sideways */}
                {d.get.code && (
                  <pre tabIndex={0} className="mt-6 overflow-x-auto rounded-2xl border border-line bg-background p-4 font-mono text-sm">
                    <code>{d.get.code}</code>
                  </pre>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Gallery */}
        <section className="reveal py-16">
          <h2 className={label}>Screens</h2>
          <ul className="grid items-start gap-6 md:grid-cols-2">
            {d.gallery.map((shot) => (
              <li key={shot.label} className={`overflow-hidden rounded-3xl border border-line bg-card ${shot.tall ? "md:max-w-xs" : ""}`}>
                <Image src={shot.image} alt={shot.alt} sizes="(min-width: 768px) 560px, 100vw" quality={95} className="w-full" />
                <p className="px-5 py-3 font-mono text-xs text-muted">{shot.label}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Next */}
        <section className="reveal grid gap-6 py-16 md:grid-cols-2">
          <Link href={`/tools/${next.slug}`} className="group rounded-3xl border border-line p-8 transition hover:border-accent">
            <span className="font-mono text-xs uppercase tracking-widest text-muted">Next tool</span>
            <span className="mt-3 block text-3xl font-medium tracking-tight">
              {next.title} <span aria-hidden className="inline-block transition group-hover:translate-x-1">→</span>
            </span>
            <span className="mt-2 block text-muted">{next.summary}</span>
          </Link>
          <Link href="/#contact" className="group rounded-3xl bg-card p-8 transition hover:bg-accent hover:text-black">
            <span className="font-mono text-xs uppercase tracking-widest opacity-70">Have something similar in mind?</span>
            <span className="mt-3 block text-3xl font-medium tracking-tight">
              Let&apos;s talk <span aria-hidden className="inline-block transition group-hover:translate-x-1">→</span>
            </span>
          </Link>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-8 text-sm text-muted">
        <p>© {site.name}</p>
        <Link href="/" className="transition hover:text-accent">
          Back to the portfolio
        </Link>
      </footer>
    </div>
  );
}
