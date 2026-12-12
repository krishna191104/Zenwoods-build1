import { ClientShell } from "@/components/layout/ClientShell";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import type { SiteData } from "@/components/layout/SiteData";
import { getCategories, getProducts, getSiteSettings } from "@/lib/content";
import { seedAvatars, seedWordmarkPhotos } from "@/lib/content/seed";

/** Public site shell: header, main, footer, and the floating UI. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, products, categories] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getCategories(),
  ]);

  const data: SiteData = {
    settings: {
      whatsappNumber: settings.whatsappNumber,
      email: settings.email,
      serviceArea: settings.serviceArea,
      footerStatement: settings.footerStatement,
      copyright: settings.copyright,
    },
    products: products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      shortLine: p.shortLine,
      gallery: p.gallery.slice(0, 1),
      sizeOptions: p.sizeOptions,
      fabricOptions: p.fabricOptions,
      finishOptions: p.finishOptions,
    })),
    categories: categories.map((c) => ({ slug: c.slug, name: c.shortLabel ?? c.name })),
    avatars: seedAvatars(),
    wordmarkPhotos: seedWordmarkPhotos(),
  };

  return (
    <ClientShell data={data}>
      <a
        href="#main"
        className="sr-only z-50 bg-surface-page px-4 py-3 type-button text-heading focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </ClientShell>
  );
}
