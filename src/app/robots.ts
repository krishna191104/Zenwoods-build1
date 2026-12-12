import type { MetadataRoute } from "next";
import { absoluteUrl, isIndexable } from "@/lib/site";

/** /robots.txt: open on production, closed on preview deployments. */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/dev", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
