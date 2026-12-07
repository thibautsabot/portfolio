import { profile } from "@/content";

/** The canonical origin: the Vercel production domain once deployed, localhost while developing. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(host ? `https://${host}` : "http://localhost:3000");

export const siteTitle = `${profile.name}, ${profile.role}`;
export const siteDescription =
  "Thibaut Sabot builds large React and Next.js frontends, keeps them fast, and helps the teams behind them ship. Next.js contributor.";

/** Escapes a JSON-LD object for safe use inside a script tag. */
export const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
