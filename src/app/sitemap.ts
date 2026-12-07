import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const abs = (p: string) => new URL(p, siteUrl).toString();
  return [
    { url: abs("/"), lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: abs("/blog"), lastModified: posts[0]?.date, changeFrequency: "monthly", priority: 0.7 },
    ...posts.map((p) => ({ url: abs(`/blog/${p.slug}`), lastModified: p.date, priority: 0.6 })),
  ];
}
