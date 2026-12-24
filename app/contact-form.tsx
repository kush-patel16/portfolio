"use client";

import { site } from "./site";

const field =
  "w-full rounded-2xl border border-line bg-transparent px-4 py-3 outline-none focus:border-accent";

// shortcut: opens the visitor's email app instead of sending from the server,
// upgrade to an email service (e.g. Resend) if messages need to send in-page.
export function ContactForm() {
  function send(data: FormData) {
    const subject = `Portfolio enquiry from ${data.get("name")}`;
    const body = `${data.get("message")}\n\nFrom: ${data.get("name")} <${data.get("email")}>`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form action={send} className="grid gap-4">
      <label className="grid gap-2 text-sm text-muted">
        Name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        Email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        Message
        <textarea name="message" required rows={5} className={field} />
      </label>
      <button className="justify-self-start rounded-full bg-accent px-6 py-3 font-medium text-black transition hover:opacity-85">
        Send message
      </button>
    </form>
  );
}
