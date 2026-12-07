import { profile } from "@/content";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(host ? `https://${host}` : "http://localhost:3000");

export const siteTitle = `${profile.name}, ${profile.role}`;
export const siteDescription = profile.pitch;
