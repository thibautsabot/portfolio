import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content");

export type PostMeta = { slug: string; title: string; description: string; date: string; minutes: number };

function read(slug: string) {
  const raw = fs.readFileSync(path.join(DIR, `${slug}.mdx`), "utf8");
  const { data, content } = matter(raw);
  const minutes = Math.max(1, Math.round(content.split(/\s+/).length / 230));
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date);
  return { meta: { slug, title: data.title, description: data.description, date, minutes } as PostMeta, content };
}

export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => read(f.replace(/\.mdx$/, "")).meta)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string) {
  if (!getPosts().some((p) => p.slug === slug)) return null;
  return read(slug);
}

// Old URLs used the file name, e.g. "/blog/How we migrated our legacy frontend to NextJS".
const LEGACY: Record<string, string> = {
  "Built my website without compromise using Nextjs": "built-my-website-with-nextjs",
  "How we are improving our Web performance": "improving-web-performance",
  "How we migrated our legacy frontend to NextJS": "migrating-legacy-frontend-to-nextjs",
};

export function legacySlug(slug: string): string | undefined {
  return LEGACY[decodeURIComponent(slug)];
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}
