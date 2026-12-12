import { getProduct, getProducts } from "@/lib/content";
import { ogSize, renderOgImage } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  return [
    {
      id: "share",
      alt: product ? `${product.name}, made to order in Chennai by Zenwoods` : "Zenwoods",
      size: ogSize,
      contentType,
    },
  ];
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

/** Product share image (template: public/og/og-product-template.jpg). */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  return renderOgImage({
    tone: "wine",
    eyebrow: "Made to order in Chennai",
    title: product?.name ?? "Zenwoods",
    subtitle: product?.shortLine,
    photo: product?.gallery[0]?.src,
  });
}
