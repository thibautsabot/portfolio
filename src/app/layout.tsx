import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./tokens.css";
import "./globals.css";
import { ThemeToggle } from "@/components/ThemeToggle";
import { profile } from "@/content";
import { beforeFirstPaintScript } from "@/lib/before-first-paint";
import { theme } from "@/lib/theme";
import { shareImage, siteDescription, siteTitle, siteUrl } from "@/lib/site";

const display = Geist({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: siteTitle, template: `%s | ${profile.name}` },
  description: siteDescription,
  authors: [{ name: profile.name, url: profile.links.github }],
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: siteTitle,
    description: siteDescription,
    url: "/",
    images: [shareImage],
  },
  twitter: { card: "summary_large_image", title: siteTitle, description: siteDescription, images: [shareImage] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: theme.light.bg },
    { media: "(prefers-color-scheme: dark)", color: theme.dark.bg },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforeFirstPaintScript }} />
      </head>
      {/* Browser extensions often add attributes to <body> before React loads, which makes dev builds warn. */}
      <body suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <ThemeToggle />
        {children}
      </body>
    </html>
  );
}
