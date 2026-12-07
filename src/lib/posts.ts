import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const POSTS_DIRECTORY = path.join(process.cwd(), "content");
const READING_SPEED_IN_WORDS_PER_MINUTE = 230;

export type PostMeta = { slug: string; title: string; description: string; date: string; minutes: number };

function readPost(slug: string): { meta: PostMeta; content: string } {
  const fileContent = fs.readFileSync(path.join(POSTS_DIRECTORY, `${slug}.mdx`), "utf8");
  const { data: frontmatter, content } = matter(fileContent);
  const wordCount = content.split(/\s+/).length;
  const minutes = Math.max(1, Math.round(wordCount / READING_SPEED_IN_WORDS_PER_MINUTE));
  // YAML turns an unquoted date into a Date object: keep the plain "2024-03-31" form.
  const date =
    frontmatter.date instanceof Date ? frontmatter.date.toISOString().slice(0, 10) : String(frontmatter.date);

  return { meta: { slug, title: frontmatter.title, description: frontmatter.description, date, minutes }, content };
}

/** All posts, newest first. */
export function getPosts(): PostMeta[] {
  return fs
    .readdirSync(POSTS_DIRECTORY)
    .filter((fileName) => fileName.endsWith(".mdx"))
    .map((fileName) => readPost(fileName.replace(/\.mdx$/, "")).meta)
    .sort((newer, older) => older.date.localeCompare(newer.date));
}

export function getPost(slug: string) {
  if (!getPosts().some((post) => post.slug === slug)) return null;
  return readPost(slug);
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}
