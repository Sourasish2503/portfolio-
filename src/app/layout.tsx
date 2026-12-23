import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/mona-sans/standard.css";
import "./globals.css";
import Nav from "@/components/Nav";
import { me } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: `${me.name}, data science and applied AI`, template: `%s | ${me.name}` },
  description:
    "Portfolio of Sourasish Paul. Try a churn model in your browser and see how InsightOS, an e-commerce analytics platform, was built and tested.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f8fb" },
    { media: "(prefers-color-scheme: dark)", color: "#12162a" },
  ],
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <footer id="contact">
          <h2>Contact</h2>
          <a className="email" href={`mailto:${me.email}`}>{me.email}</a>
          <p>
            <a href={me.github}>GitHub</a>
            <a href={me.linkedin}>LinkedIn</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
