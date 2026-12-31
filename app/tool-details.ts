// The long-form content for each tool's own page (/tools/<slug>), keyed by the
// slug in site.ts. Features are taken from each tool's live site, README or
// screenshots; edit the wording here.
import type { StaticImageData } from "next/image";
import ipoLens from "@/public/projects/ipo-lens.png";
import ipoLensCalendar from "@/public/projects/ipo-lens-calendar.png";
import ipoLensDetail from "@/public/projects/ipo-lens-detail.png";
import ipoLensMobile from "@/public/projects/ipo-lens-mobile.png";
import ipoLensPan from "@/public/projects/ipo-lens-pan.png";
import ipoLensTrack from "@/public/projects/ipo-lens-track.png";
import botChat from "@/public/projects/support-bot-chat.png";
import botDashboard from "@/public/projects/support-bot-dashboard.png";
import botWorkflow from "@/public/projects/support-bot-n8n.png";
import tokenPilot from "@/public/projects/tokenpilot.png";
import tokenPilotMobile from "@/public/projects/tokenpilot-mobile.png";

export type ToolDetail = {
  intro: string;
  why: { name: string; about: string }[];
  features: { name: string; about: string }[];
  worksWith?: { label: string; items: string[] };
  get: { title: string; about: string; steps: string[]; code?: string; note?: string; contact?: boolean };
  gallery: { image: StaticImageData; label: string; alt: string; tall?: boolean }[];
  workflow?: boolean; // show the animated n8n workflow
};

export const details: Record<string, ToolDetail> = {
  tokenpilot: {
    intro:
      "A Chrome extension for people who use AI chatbots every day. It sits on ChatGPT, Claude, Gemini and other AI sites and tells you how much room your prompt takes, before the model cuts you off.",
    why: [
      { name: "No more surprise cut-offs", about: "See how much of the model's context window your prompt uses while you type, not after it fails." },
      { name: "Switch AI without starting over", about: "Move a whole conversation from one AI to another and carry on where you left off." },
      { name: "Take terminal work to the browser", about: "Continue a Claude Code session in any web AI with one slash command." },
    ],
    features: [
      { name: "Live token counter", about: "A real-time estimate as you type, with a ring showing how much of the context window is used and how much is free." },
      { name: "Model detection", about: "Knows which model you are on and adjusts the limit. Covers 13+ platforms and 30+ models." },
      { name: "Chat Transfer", about: "Exports the whole conversation as a Markdown file with a ready-made prompt to continue it, and shows its token cost before you download." },
      { name: "Claude Code bridge", about: "/relay copies your terminal session to the clipboard; open a web AI and one click pastes it in." },
      { name: "Save a session as a file", about: "/relay-download saves the session as a Markdown file to archive, share or continue on another machine." },
      { name: "Rescue mode", about: "When Claude Code's context is completely full, export the session from a new terminal so nothing is lost." },
      { name: "Readability analysis", about: "Rates a prompt Clear, Moderate or Complex and its strength from Basic to Expert, with tips shown inline." },
      { name: "Prompt history", about: "Keeps your last 50 prompts on each AI site, stored locally. Search, restore, copy, delete, or export as CSV or JSON." },
      { name: "Model comparator", about: "Shows how the same prompt fits GPT-4o, Claude, Gemini, o3, Mistral and DeepSeek side by side." },
      { name: "Free-tier limits", about: "Shows each platform's free message limits next to the counter." },
    ],
    worksWith: {
      label: "Works on",
      items: ["ChatGPT", "Claude", "Gemini", "Google AI Studio", "Perplexity", "Mistral Le Chat", "DeepSeek", "GitHub Copilot", "Arena.ai", "Claude Code CLI"],
    },
    get: {
      title: "How to install it",
      about: "TokenPilot is free and open source. It is not on the Chrome Web Store yet, so it is installed from GitHub. It works in Chrome, Edge, Brave and Arc.",
      steps: [
        "Download the code from GitHub with the command below.",
        "Open chrome://extensions and switch on Developer mode (top right).",
        "Click Load unpacked and choose the tokenpilot folder inside the download.",
        "Pin the extension, then open any supported AI site. The widget appears in the bottom-right corner.",
      ],
      code: "git clone https://github.com/kushpatel-dev/TokenPilot.git",
      note: "Optional: run bash install.sh inside the folder to add the /relay commands to Claude Code. This part needs Node.js.",
    },
    gallery: [
      { image: tokenPilot, label: "Website", alt: "TokenPilot website: Stop losing your AI conversations. Transfer them anywhere." },
      { image: tokenPilotMobile, label: "On a phone", alt: "TokenPilot website on a phone-sized screen", tall: true },
    ],
  },

  "ipo-lens": {
    intro:
      "A free research tool for anyone applying to Indian IPOs. It pulls the public numbers for every Mainboard and SME issue into one place and explains them in plain language.",
    why: [
      { name: "Decide in minutes", about: "Demand, price, allotment odds and the key dates for an IPO are on one page, not spread across five sites." },
      { name: "Real numbers first", about: "Built on public NSE and BSE data. Informal pre-listing premiums are kept separate and disclosed as such." },
      { name: "Never miss a date", about: "A calendar, a watchlist and alerts tell you when an IPO opens, closes and allots." },
    ],
    features: [
      { name: "Live IPO list", about: "Open, upcoming and closed Mainboard and SME IPOs, with search and filters. Prices refresh about every minute." },
      { name: "Demand score", about: "A 0–100 score with a plain label, from Cautious to Strong Institutional Demand." },
      { name: "Subscription breakdown", about: "Times subscribed and shares bid for Retail, sNII and bNII, day by day." },
      { name: "In simple words", about: "A short plain-language read on demand, price, growth and big investors." },
      { name: "Allotment odds calculator", about: "Your chance of getting shares in each category, with lot size and what to pay." },
      { name: "Is the price fair?", about: "P/E set against similar listed companies." },
      { name: "Anchor book rating", about: "How strong the big investors who came in before the IPO are." },
      { name: "Growth and use of money", about: "Is the business growing, and where the IPO money goes." },
      { name: "IPOscope", about: "The premium quoted before listing, with the expected profit per application. Informal figures, disclosed as such, with the source credited." },
      { name: "IPO calendar", about: "Every open, close, allotment and listing date, with the live figure that matters that day." },
      { name: "Track record", about: "How the year's IPOs trade against their issue price: gainers, losers and the typical result." },
      { name: "Push alerts", about: "A reminder when an IPO opens, closes today, or allots." },
      { name: "PAN and allotment", about: "Save your PAN once and the app checks every allotment for you, or open the registrar's own page in one tap." },
      { name: "Watchlist", about: "Bookmark the IPOs you care about and follow them in one place, saved on your device." },
      { name: "English and Gujarati", about: "Switch the whole app between the two languages in Settings." },
      { name: "Free account", about: "Sign up in about 20 seconds, confirmed with a 6-digit code sent to your email, to unlock saved PANs, automatic allotment checks, IPOscope and IPO updates." },
      { name: "One-tap install", about: "An Install button adds it to your phone or computer like an app, with no app store. Day, Night and Auto themes." },
    ],
    get: {
      title: "How to use it",
      about: "It runs in the browser and installs like an app, with no app store. Browsing every IPO is open to all; a free account unlocks the personal features.",
      steps: [
        "Open the live site on your phone or computer.",
        "Tap Install on the banner at the top to keep it as an app.",
        "Sign up free with your name, mobile number and email, and enter the 6-digit code sent to your inbox. This unlocks saved PANs, automatic allotment checks and IPOscope.",
        "Open Settings to turn on IPO alerts and to switch between English and Gujarati.",
      ],
      note: "Scores, odds and labels are arithmetic on public data, for learning. IPOscope premiums are informal, unregulated figures. Nothing here is investment advice.",
    },
    gallery: [
      { image: ipoLens, label: "All IPOs", alt: "IPO Lens home: an Install banner, a search box, and every IPO as a card with dates, price, lot size and times subscribed" },
      { image: ipoLensDetail, label: "One IPO in depth", alt: "IPO Lens detail page for one IPO: status timeline, times subscribed, demand score, a Did you get shares? box with links to the registrar, price band, lot size and minimum investment" },
      { image: ipoLensCalendar, label: "Calendar", alt: "IPO Lens calendar listing each day's IPO openings, closings, allotments and listings with a live figure for each" },
      { image: ipoLensPan, label: "PAN and allotment", alt: "IPO Lens PAN and allotment screen: save your PAN once and check every allotment with one tap, unlocked by a free account" },
      { image: ipoLensTrack, label: "Track record", alt: "IPO Lens track record: how many of the year's IPOs trade above their issue price, the typical gain, and the biggest gainers" },
      { image: ipoLensMobile, label: "On a phone", alt: "IPO Lens on a phone-sized screen", tall: true },
    ],
  },

  "ai-support-bot": {
    intro:
      "A support chatbot for online stores. Shoppers get an answer straight away, the team only steps in when a person is really needed, and the owner sees what customers are asking.",
    why: [
      { name: "Answers at any hour", about: "Common questions about products, orders, shipping and returns get an instant reply, day or night." },
      { name: "People only where they are needed", about: "When the bot cannot help, one click hands the chat to the team, who are alerted by email." },
      { name: "See what shoppers ask", about: "Questions the bot could not answer are collected, so the store knows which FAQs to add next." },
    ],
    features: [
      { name: "Chat widget", about: "Sits on the store, in the store's own colours, with emoji and quick actions." },
      { name: "FAQ answers by meaning", about: "Matches a question to the store's FAQs by what it means, not only by its keywords." },
      { name: "AI answers from store content", about: "When no FAQ fits, an AI model answers from the store's own content." },
      { name: "Order status and history", about: "Looks up where an order is and what a shopper has ordered before." },
      { name: "Product lookup", about: "Finds products and answers questions about them." },
      { name: "Talk to a person", about: "A hand-off button that is always available in the chat." },
      { name: "Shared inbox", about: "The support team replies to handed-over chats from one inbox, in the same conversation." },
      { name: "Email alerts", about: "The team gets an email when a chat needs a person." },
      { name: "Dashboard", about: "Conversations, questions asked, share answered by the bot, and chats handed to a person." },
      { name: "Many stores, one place", about: "Runs several stores at once and compares them side by side." },
      { name: "Unanswered questions", about: "A running list of what the bot could not answer." },
      { name: "Feedback and ratings", about: "Thumbs up or down on answers, and a star rating for chats with the team." },
    ],
    get: {
      title: "How to get it",
      about: "This one is not a public download. It is set up privately for each store, connected to that store's FAQs, products and orders.",
      steps: [],
      contact: true,
    },
    gallery: [
      { image: botDashboard, label: "Dashboard", alt: "Support bot dashboard: conversations, questions asked, share answered by the bot, hand-offs, feedback and ratings, with charts per store" },
      { image: botWorkflow, label: "The real workflow in n8n", alt: "n8n workflow named Support – Chat Router: a webhook feeds a router that branches to FAQ, AI answer, order status, products, order history and hand-off, then builds a reply, logs it and sends an email alert" },
      { image: botChat, label: "Chat widget", alt: "Support bot chat widget: greeting, a Talk to a person request, and a reply from the support team", tall: true },
    ],
    workflow: true,
  },
};
