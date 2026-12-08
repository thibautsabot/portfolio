import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const POSTS_DIR = path.join(process.cwd(), "content");
const WORDS_PER_MINUTE = 230;

export type PostMeta = { slug: string; title: string; description: string; date: string; minutes: number };

function readPost(slug: string): { meta: PostMeta; content: string } {
  const file = fs.readFileSync(path.join(POSTS_DIR, `${slug}.mdx`), "utf8");
  const { data: frontmatter, content } = matter(file);
  const wordCount = content.split(/\s+/).length;
  const minutes = Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
  // YAML turns an unquoted date into a Date object: keep the plain "2024-03-31" form.
  const date =
    frontmatter.date instanceof Date ? frontmatter.date.toISOString().slice(0, 10) : String(frontmatter.date);

  return { meta: { slug, title: frontmatter.title, description: frontmatter.description, date, minutes }, content };
}

/** All posts, newest first. */
export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(POSTS_DIR)
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map((fileName) => readPost(fileName.replace(/\.mdx$/, "")).meta)
    .sort((newer, older) => older.date.localeCompare(newer.date));
}

// A slug is only ever a file name: anything else (such as "../package") is not a post.
export function getPost(slug: string) {
  if (!/^[\w-]+$/.test(slug) || !fs.existsSync(path.join(POSTS_DIR, `${slug}.mdx`))) return null;
  return readPost(slug);
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}
