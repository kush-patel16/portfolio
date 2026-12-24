// All portfolio content lives here. Edit this file to change the site.
import type { StaticImageData } from "next/image";
import ipoLens from "@/public/projects/ipo-lens.png";
import ipoLensMobile from "@/public/projects/ipo-lens-mobile.png";
import botChat from "@/public/projects/support-bot-chat.png";
import botDashboard from "@/public/projects/support-bot-dashboard.png";
import tokenPilot from "@/public/projects/tokenpilot.png";
import tokenPilotMobile from "@/public/projects/tokenpilot-mobile.png";

export const site = {
  name: "Kush Patel",
  role: "Developer",
  headline: "I build AI tools, storefronts & web apps.",
  intro:
    "Developer based in India. I ship small, useful products end to end, from Chrome extensions to Shopify themes and Next.js apps.",
  email: "kushpatel16102003@gmail.com", // the contact form sends here
  whatsapp: "919054940409", // country code + number, no plus sign
  linkedin: "https://in.linkedin.com/in/kush-kaneria",
  github: "https://github.com/kushpatel-dev",
  about: [
    "I like building tools that remove a small daily annoyance: counting tokens before a prompt hits the limit, checking an IPO without the noise, or answering the same support question for the hundredth time.",
    "I work across the stack and I am open to full-time roles and freelance projects.",
  ],
  skills: [
    "Next.js",
    "React",
    "TypeScript",
    "JavaScript",
    "Tailwind CSS",
    "Shopify / Liquid",
    "Chrome Extensions",
    "AI integrations",
    "Vercel",
  ],
};

export type Project = {
  title: string;
  kind: string;
  summary: string;
  points: string[];
  tags: string[];
  color: string;
  image: StaticImageData;
  overlay?: StaticImageData; // second image that slides in on hover
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    title: "TokenPilot",
    kind: "Chrome extension",
    summary: "Know your token count before you hit send.",
    points: [
      "Live token counter and context-window meter on ChatGPT, Claude, Gemini and 10+ other AI sites",
      "Chat Transfer: move a whole conversation from one AI to another as a Markdown file",
      "Claude Code bridge: continue a terminal session in any web AI with one slash command",
    ],
    tags: ["JavaScript", "Chrome Extension", "AI"],
    color: "#30d158",
    image: tokenPilot,
    overlay: tokenPilotMobile,
    links: [
      { label: "Website", href: "https://token-pilot-web.vercel.app" },
      { label: "GitHub", href: "https://github.com/kushpatel-dev/TokenPilot" },
    ],
  },
  {
    title: "IPO Lens",
    kind: "Web app",
    summary: "A live tracker for Indian IPOs, without the grey-market noise.",
    points: [
      "Live data from public NSE/BSE exchange filings and RHP documents",
      "No GMP numbers: only what the official sources say",
      "Built for learning, with clear not-investment-advice labelling",
    ],
    tags: ["Next.js", "Live data", "Finance"],
    color: "#f9bd4e",
    image: ipoLens,
    overlay: ipoLensMobile,
    links: [{ label: "Live site", href: "https://ipo-lens-alpha.vercel.app/" }],
  },
  {
    title: "AI Support Bot",
    kind: "AI chatbot + dashboard",
    summary: "A store chatbot that answers shoppers and hands over to a person when it should.",
    points: [
      "Answers questions about products, orders, shipping and returns from the store's own FAQs",
      "One click to talk to a person, with a live inbox for the support team",
      "Dashboard across multiple stores: answer rate, unanswered questions, feedback and ratings",
    ],
    tags: ["AI", "E-commerce", "Live chat", "Analytics"],
    color: "#f46b5d",
    image: botDashboard,
    overlay: botChat,
    links: [],
  },
];
