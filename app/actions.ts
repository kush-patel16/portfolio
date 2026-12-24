"use server";

import { site } from "./site";

export type ContactState = { ok: boolean; message: string } | null;

const fallback = `Sorry, the message could not be sent. Please email ${site.email} directly.`;

// Emails the visitor's message to the site owner through Resend's HTTP API.
// Needs RESEND_API_KEY. Until a sending domain is verified, Resend only delivers
// from onboarding@resend.dev to the Resend account's own address; set
// CONTACT_FROM once a domain is verified.
export async function sendMessage(_prev: ContactState, data: FormData): Promise<ContactState> {
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();

  // Hidden field real visitors never fill in; bots do. Pretend it worked.
  if (data.get("company")) return { ok: true, message: "Thanks! Your message is on its way." };

  if (!name || name.length > 100) return { ok: false, message: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200)
    return { ok: false, message: "Please enter a valid email address." };
  if (message.length < 5 || message.length > 5000)
    return { ok: false, message: "Please write a message (up to 5,000 characters)." };

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("Contact form: RESEND_API_KEY is not set");
    // The key is a Vercel secret, so it only exists on the live site, not on localhost
    if (process.env.NODE_ENV !== "production")
      return { ok: false, message: "Sending is switched off in this local preview. Test the form on the live site." };
    return { ok: false, message: fallback };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to: site.email,
        reply_to: email, // hitting Reply answers the visitor
        subject: `Portfolio message from ${name.replace(/[\r\n]+/g, " ")}`,
        text: `${message}\n\nFrom: ${name} <${email}>`,
      }),
    });
    if (!res.ok) {
      console.error("Contact form: Resend replied", res.status, await res.text());
      return { ok: false, message: fallback };
    }
  } catch (err) {
    console.error("Contact form: request failed", err);
    return { ok: false, message: fallback };
  }

  return { ok: true, message: "Thanks! Your message is on its way." };
}
