import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Season } from "./season";
import { SmoothScroll } from "./smooth-scroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kush Patel — Developer",
  description: "Portfolio of Kush Patel: AI tools, Shopify storefronts and web apps.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        {/* On every page: inertia scrolling and the seasonal atmosphere */}
        <SmoothScroll />
        <Season />
        {children}
      </body>
    </html>
  );
}
