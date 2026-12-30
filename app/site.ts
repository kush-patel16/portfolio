// All portfolio content lives here. Edit this file to change the site.
import type { StaticImageData } from "next/image";
import ipoLens from "@/public/projects/ipo-lens.png";
import ipoLensMobile from "@/public/projects/ipo-lens-mobile.png";
import botChat from "@/public/projects/support-bot-chat.png";
import botDashboard from "@/public/projects/support-bot-dashboard.png";
import botWorkflow from "@/public/projects/support-bot-n8n.png";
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
    "n8n automation",
    "Vercel",
  ],
};

export type Project = {
  slug: string; // its page lives at /tools/<slug>
  title: string;
  kind: string;
  summary: string;
  points: string[];
  steps: string[]; // "How it works", shown in its own section
  tags: string[];
  color: string;
  image: StaticImageData;
  overlay?: StaticImageData; // second image that slides in on hover
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "tokenpilot",
    title: "TokenPilot",
    kind: "Chrome extension",
    summary: "Know your token count before you hit send.",
    points: [
      "Live token counter and context-window meter on ChatGPT, Claude, Gemini and 10+ other AI sites",
      "Chat Transfer: move a whole conversation from one AI to another as a Markdown file",
      "Claude Code bridge: continue a terminal session in any web AI with one slash command",
    ],
    steps: [
      "Install the extension in Chrome. No account or setup.",
      "Type a prompt on ChatGPT, Claude or Gemini and watch the token count and context meter update live.",
      "Running out of room? Export the whole chat and carry on in another AI.",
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
    slug: "ipo-lens",
    title: "IPO Lens",
    kind: "Web app",
    summary: "Every Indian Mainboard and SME IPO, in real numbers.",
    points: [
      "Live subscription, a 0–100 demand score and a plain-language summary for every IPO, from NSE and BSE",
      "Allotment odds calculator, fair-price check against similar companies, and a calendar of every key date",
      "One-tap allotment checks, a watchlist and alerts, in English or Gujarati, plus a track record of the year's IPOs",
    ],
    steps: [
      "Open the site and tap Install to keep it as an app. No app store needed.",
      "Pick an IPO to see its demand score, who is subscribing, whether the price is fair, and your odds of allotment.",
      "Sign up free to check your allotment with one tap, and turn on alerts for when an IPO opens, closes and allots.",
    ],
    tags: ["Next.js", "Live data", "Installable app", "English + Gujarati"],
    color: "#f9bd4e",
    image: ipoLens,
    overlay: ipoLensMobile,
    links: [{ label: "Live site", href: "https://ipo-lens-alpha.vercel.app/" }],
  },
  {
    slug: "ai-support-bot",
    title: "AI Support Bot",
    kind: "AI chatbot + dashboard",
    summary: "A store chatbot that answers shoppers and hands over to a person when it should.",
    points: [
      "Answers questions about products, orders, shipping and returns from the store's own FAQs",
      "Runs on an n8n automation that routes each message to FAQs, AI, order lookup or a person",
      "Dashboard across multiple stores: answer rate, unanswered questions, feedback and ratings",
    ],
    steps: [
      "The chat widget sits on the store, ready for shoppers at any hour.",
      "The bot answers from the store's own FAQs, products and orders.",
      "When it can't help, one click brings in a person, and the team replies from a shared inbox.",
    ],
    tags: ["AI", "n8n", "E-commerce", "Live chat"],
    color: "#f46b5d",
    image: botDashboard,
    overlay: botChat,
    links: [],
  },
];

// Smaller projects, shown as a "More on GitHub" grid
export const moreRepos = [
  {
    name: "next-node-codex",
    about: "Full-stack starter: a Next.js front end talking to a Node.js API.",
    lang: "TypeScript",
    href: "https://github.com/kush-patel16/next-node-codex",
  },
  {
    name: "NutriScan",
    about: "Python app that looks up nutrition facts for everyday foods.",
    lang: "Python",
    href: "https://github.com/kush-patel16/NutriScan",
  },
  {
    name: "BMI & Calorie App",
    about: "Python app that works out your BMI and daily calorie needs.",
    lang: "Python",
    href: "https://github.com/kush-patel16/bmi-calorie-app",
  },
  {
    name: "Weather App",
    about: "Look up the current weather for any city, in plain JavaScript.",
    lang: "JavaScript",
    href: "https://github.com/kush-patel16/weather-app",
  },
];

// The n8n workflow behind the AI Support Bot, shown in the "Automation" section
export const automation = {
  title: "The workflow behind the support bot",
  intro:
    "The bot's brain is an automation I built in n8n. Around 30 connected steps take each shopper message from the chat widget to the right answer, with no code to redeploy when the logic changes.",
  image: botWorkflow,
  steps: [
    {
      name: "Receive",
      about: "A webhook takes the message from the chat widget and loads the store's context and the conversation so far.",
    },
    {
      name: "Understand",
      about: "The message is matched against the store's FAQs by meaning, and an AI model classifies anything that doesn't match.",
    },
    {
      name: "Route",
      about: "A router picks one path: FAQ answer, AI answer from store content, order status, order history, product lookup, or hand-off to a person.",
    },
    {
      name: "Reply and alert",
      about: "The reply goes back to the widget and is logged to the database. If a person is needed, the team gets an email alert.",
    },
  ],
};
