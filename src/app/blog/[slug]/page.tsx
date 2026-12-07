import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getPost, getPosts, legacySlug } from "@/lib/posts";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? { title: post.meta.title, description: post.meta.description } : {};
}

const components = {
  h1: (p: React.ComponentProps<"h2">) => <h2 {...p} />,
  a: ({ href = "", ...p }: React.ComponentProps<"a">) =>
    href.startsWith("/") ? <Link href={href} {...p} /> : <a href={href} rel="noopener noreferrer" {...p} />,
  Image: ({ src, alt, width, height }: { src: string; alt: string; width: string | number; height: string | number }) => (
    <Image src={src} alt={alt} width={Number(width)} height={Number(height)} sizes="(max-width: 760px) 100vw, 700px" />
  ),
};

export default async function Post({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) {
    const moved = legacySlug(slug);
    if (moved) permanentRedirect(`/blog/${moved}`);
    notFound();
  }

  return (
    <main id="main" className="article">
      <Link href="/#writing" className="back">
        Thibaut Sabot
      </Link>
      <header>
        <h1>{post.meta.title}</h1>
        <p className="post-meta">
          {post.meta.minutes} min read
        </p>
      </header>
      <div className="prose article-body">
        <MDXRemote source={post.content} components={components} />
      </div>
    </main>
  );
}
