import Link from "next/link";
import type { PostMeta } from "@/lib/posts";

/** The list of posts, shared by the home page and the blog index. */
export default function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="posts">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`}>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            <span className="post-meta">{post.minutes} min read</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
