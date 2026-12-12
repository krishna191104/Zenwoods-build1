import type { MetadataRoute } from "next";
import { getPosts, getProducts } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

/**
 * /sitemap.xml: the public pages, every product and every post. The legal pages
 * are added here once they are built.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([getProducts(), getPosts()]);
  const newestPost = posts
    .map((p) => p.publishedAt)
    .filter(Boolean)
    .sort()
    .at(-1);

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/collections"), changeFrequency: "weekly", priority: 0.9 },
    ...products.map((p) => ({
      url: absoluteUrl(`/collections/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: absoluteUrl("/about"), changeFrequency: "yearly", priority: 0.6 },
    {
      url: absoluteUrl("/blogs"),
      lastModified: newestPost,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...posts.map((p) => ({
      url: absoluteUrl(`/blogs/${p.slug}`),
      lastModified: p.publishedAt || undefined,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
