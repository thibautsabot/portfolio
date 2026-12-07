import Link from "next/link";
import type { PostMeta } from "@/lib/posts";
import { formatDate } from "@/lib/posts";

/** The list of posts, shared by the home page and the blog index. */
export default function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="posts">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}`}>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <span className="post-meta">
              <time dateTime={p.date}>{formatDate(p.date)}</time> · {p.minutes} min read
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
