"use client";

import { useActionState } from "react";
import { sendMessage } from "./actions";
import { MiniBot } from "./bot-face";

const field =
  "w-full rounded-2xl border border-line bg-transparent px-4 py-3 outline-none focus:border-accent";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, null);

  if (state?.ok) {
    return (
      <p role="status" className="self-start rounded-3xl bg-card p-8 text-lg">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-2 text-sm text-muted">
        Name
        <input name="name" required maxLength={100} autoComplete="name" className={field} />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </label>
      <label className="grid gap-2 text-sm text-muted">
        Message
        <textarea name="message" required minLength={5} maxLength={5000} rows={5} className={field} />
      </label>
      {/* Spam trap: hidden from people and screen readers, bots fill it in */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state && (
        <p role="alert" className="text-sm text-[#f46b5d]">
          {state.message}
        </p>
      )}
      <button
        disabled={pending}
        className="inline-flex items-center gap-2 justify-self-start rounded-full bg-accent px-6 py-3 font-medium text-black transition hover:opacity-85 disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"} <MiniBot />
      </button>
    </form>
  );
}
