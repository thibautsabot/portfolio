import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { formatDate, getPost, getPosts } from "@/lib/posts";
import { jsonLd, siteUrl } from "@/lib/site";
import { profile } from "@/content";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { title, description, date } = post.meta;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.meta.slug}` },
    openGraph: { type: "article", title, description, publishedTime: date, authors: [profile.name] },
    twitter: { card: "summary_large_image", title, description },
  };
}

const components = {
  h1: ({ children, ...p }: React.ComponentProps<"h2">) => <h2 {...p}>{children}</h2>,
  a: ({ href = "", children, ...p }: React.ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <Link href={href} {...p}>
        {children}
      </Link>
    ) : (
      <a href={href} rel="noopener noreferrer" {...p}>
        {children}
      </a>
    ),
  Image: ({ src, alt, width, height }: { src: string; alt: string; width: string | number; height: string | number }) => (
    <Image src={src} alt={alt} width={Number(width)} height={Number(height)} sizes="(max-width: 760px) 100vw, 700px" />
  ),
};

export default async function Post({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { title, description, date, slug: id } = post.meta;
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: date,
    mainEntityOfPage: new URL(`/blog/${id}`, siteUrl).toString(),
    author: { "@type": "Person", name: profile.name, url: new URL("/", siteUrl).toString() },
  };

  return (
    <main id="main" className="article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
      <Link href="/#writing" className="back">
        Thibaut Sabot
      </Link>
      <header>
        <h1>{post.meta.title}</h1>
        <p className="post-meta">
          <time dateTime={date}>{formatDate(date)}</time> · {post.meta.minutes} min read
        </p>
      </header>
      <div className="prose article-body">
        <MDXRemote source={post.content} components={components} />
      </div>
    </main>
  );
}
