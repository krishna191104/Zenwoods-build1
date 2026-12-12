import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Details } from "@/components/product/Details";
import { Gallery } from "@/components/product/Gallery";
import { PairsWell } from "@/components/product/PairsWell";
import { ProductOptions } from "@/components/product/ProductOptions";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/seo/JsonLd";
import { Cta } from "@/components/sections/home/Cta";
import { Faq } from "@/components/sections/home/Faq";
import { getCategories, getFaqs, getProduct, getProducts } from "@/lib/content";
import type { Product } from "@/lib/content/types";
import { absoluteUrl } from "@/lib/site";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return {
    title: `${product.name}, made to order in Chennai`,
    description:
      product.description ??
      `${product.name}, made to order in Chennai in your size, fabric and finish.`,
    alternates: { canonical: `/collections/${product.slug}` },
  };
}

/** Saved choices first, then the same room, then anything else; never itself. */
function pairsFor(product: Product, all: Product[]): Product[] {
  const others = all.filter((p) => p.id !== product.id);
  const chosen = product.pairsWith
    .map((s) => others.find((p) => p.slug === s))
    .filter((p): p is Product => Boolean(p));
  const fill = [...others.filter((p) => p.categorySlug === product.categorySlug), ...others].filter(
    (p) => !chosen.includes(p),
  );
  return [...new Set([...chosen, ...fill])].slice(0, 4);
}

export default async function ProductPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [product, all, categories, generalFaqs] = await Promise.all([
    getProduct(slug),
    getProducts(),
    getCategories(),
    getFaqs(),
  ]);
  if (!product) notFound();
  const category = categories.find((c) => c.slug === product.categorySlug);
  const short = product.displayName ?? product.name.split(" ")[0];
  const faqs = (product.faqs.length ? product.faqs : generalFaqs).slice(0, 5);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url: absoluteUrl(`/collections/${product.slug}`),
    image: product.gallery.map((g) => (g.src.startsWith("http") ? g.src : absoluteUrl(g.src))),
    category: category?.name,
    brand: { "@type": "Brand", name: "Zenwoods" },
  };

  return (
    <>
      <JsonLd
        data={[
          jsonLd,
          breadcrumbJsonLd([
            { name: "Collections", path: "/collections" },
            ...(category
              ? [{ name: category.name, path: `/collections?category=${category.slug}` }]
              : []),
            { name: product.name, path: `/collections/${product.slug}` },
          ]),
          ...(faqs.length ? [faqJsonLd(faqs)] : []),
        ]}
      />
      <nav
        aria-label="Breadcrumb"
        className="px-4 pt-2 pb-3 type-caption text-muted md:px-8 lg:hidden"
      >
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/collections" className="inline-block py-1 hover:text-heading">
              Collections
            </Link>
          </li>
          {category ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/collections?category=${category.slug}`}
                  className="inline-block py-1 hover:text-heading"
                >
                  {category.name}
                </Link>
              </li>
            </>
          ) : null}
        </ol>
      </nav>

      {/* Desktop: the photo strip and the options card fill the screen below the header. */}
      <section className="pb-12 lg:relative lg:h-[calc(100svh-95px-24px)] lg:min-h-[600px] lg:px-16 lg:pb-0">
        <Gallery
          images={product.gallery}
          name={product.name}
          className="aspect-[390/300] md:aspect-[4/3] lg:aspect-auto lg:h-full lg:rounded-[14px]"
        />
        <ProductOptions
          product={product}
          className="mt-10 px-4 md:px-8 lg:absolute lg:right-[88px] lg:bottom-6 lg:mt-0 lg:max-h-[calc(100%-48px)] lg:w-[438px] lg:overflow-y-auto xl:right-[96px] xl:bottom-8 xl:max-h-[calc(100%-64px)]"
        />
      </section>

      <Details product={product} />
      <PairsWell title={`Pairs well with ${short}`} products={pairsFor(product, all)} />
      <Faq faqs={faqs} />
      <Cta />
    </>
  );
}
