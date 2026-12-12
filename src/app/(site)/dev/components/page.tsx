import type { Metadata } from "next";
import { getCategories, getPosts, getProducts, getSiteSettings } from "@/lib/content";
import { Showcase } from "./Showcase";

export const metadata: Metadata = {
  title: "Components",
  robots: { index: false, follow: false },
};

/** Every component, state and animation from the design system (Phase 1 review page). */
export default async function DevComponentsPage() {
  const [products, posts, categories, settings] = await Promise.all([
    getProducts(),
    getPosts(),
    getCategories(),
    getSiteSettings(),
  ]);
  return (
    <Showcase
      products={products.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        shortLine: p.shortLine,
        image: p.gallery[0] ?? null,
        fabric: p.fabricOptions.find((f) => f.isDefault) ?? p.fabricOptions[0],
        finish: p.finishOptions.find((f) => f.isDefault) ?? p.finishOptions[0],
        size: p.sizeOptions.find((s) => s.isDefault)?.label,
      }))}
      posts={posts.filter((p) => !p.featured)}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name, image: c.image }))}
      trustBand={settings.trustBand}
    />
  );
}
