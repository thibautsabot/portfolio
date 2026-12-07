import type { Metadata } from "next";
import Link from "next/link";
import PostList from "@/components/PostList";
import { profile } from "@/content";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Articles on Next.js, web performance and large frontend migrations.",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  return (
    <main id="main" className="article">
      <Link href="/" className="back">
        {profile.name}
      </Link>
      <header>
        <h1>Writing</h1>
        <p className="post-meta">
          Articles on Next.js, web performance and large frontend migrations.{" "}
          {/* The feed is a route handler, not a page, so a plain link is right. */}
          {/* oxlint-disable-next-line next/no-html-link-for-pages */}
          <a href="/feed.xml">RSS</a>
        </p>
      </header>
      <PostList posts={getPosts()} />
    </main>
  );
}
