import { profile } from "@/content";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(host ? `https://${host}` : "http://localhost:3000");

export const siteTitle = `${profile.name}, ${profile.role}`;
export const siteDescription = profile.pitch;

/** The image shown when a link to the site is shared (public/og.png, 1200 by 630). */
export const shareImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${siteTitle} at ${profile.current.company}`,
};
