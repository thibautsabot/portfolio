import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { formatDate, getPost, getPosts } from "@/lib/posts";
import { profile } from "@/content";
import { cx } from "@/lib/css";
import { shareImage } from "@/lib/site";
import styles from "../article.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { title, description, date, slug } = post.meta;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: date,
      authors: [profile.name],
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}

// The page title is the h1, so # in a post renders as h2, ## as h3, and so on.
const mdxComponents = {
  h1: ({ children, ...props }: React.ComponentProps<"h2">) => <h2 {...props}>{children}</h2>,
  h2: ({ children, ...props }: React.ComponentProps<"h3">) => <h3 {...props}>{children}</h3>,
  h3: ({ children, ...props }: React.ComponentProps<"h4">) => <h4 {...props}>{children}</h4>,
  h4: ({ children, ...props }: React.ComponentProps<"h5">) => <h5 {...props}>{children}</h5>,
  a: ({ href = "", children, ...props }: React.ComponentProps<"a">) =>
    href.startsWith("/") ? (
      <Link href={href} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} rel="noopener noreferrer" {...props}>
        {children}
      </a>
    ),
  Image: ({
    src,
    alt,
    width,
    height,
  }: {
    src: string;
    alt: string;
    width: string | number;
    height: string | number;
  }) => (
    <Image src={src} alt={alt} width={Number(width)} height={Number(height)} sizes="(max-width: 760px) 100vw, 700px" />
  ),
};

export default async function Post({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { date } = post.meta;

  return (
    <main id="main" className={styles.article}>
      <Link href="/#writing" className={styles.back}>
        {profile.name}
      </Link>
      <header>
        <h1>{post.meta.title}</h1>
        <p className={styles.meta}>
          <time dateTime={date}>{formatDate(date)}</time> · {post.meta.minutes} min read
        </p>
      </header>
      <div className={cx(styles.prose, styles.body)}>
        <MDXRemote source={post.content} components={mdxComponents} />
      </div>
    </main>
  );
}
