import Link from "next/link";
import type { PostMeta } from "@/lib/posts";
import styles from "./PostList.module.css";

/** The list of posts, shared by the home page and the blog index. */
export function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className={styles.posts}>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`}>
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            <span className={styles.meta}>{post.minutes} min read</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
