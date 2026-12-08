import type { Metadata } from "next";
import Link from "next/link";
import { PostList } from "@/components/PostList/PostList";
import { profile } from "@/content";
import { getPosts } from "@/lib/posts";
import styles from "./article.module.css";

export const metadata: Metadata = {
  title: "Writing",
  description: "Articles on Next.js, web performance and large frontend migrations.",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  return (
    <main id="main" className={styles.article}>
      <Link href="/" className={styles.back}>
        {profile.name}
      </Link>
      <header>
        <h1>Writing</h1>
        <p className={styles.meta}>Articles on Next.js, web performance and large frontend migrations.</p>
      </header>
      <PostList posts={getPosts()} />
    </main>
  );
}
