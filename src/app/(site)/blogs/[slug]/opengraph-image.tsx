import { getPost, getPostDetails } from "@/lib/content";
import { ogSize, renderOgImage } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return [{ id: "share", alt: post?.title ?? "Zenwoods blogs", size: ogSize, contentType }];
}

export async function generateStaticParams() {
  const posts = await getPostDetails();
  return posts.map((p) => ({ slug: p.slug }));
}

/** Post share image (template: public/og/og-blog-template.jpg). */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return renderOgImage({
    tone: "olive",
    eyebrow: `Blogs · ${post?.category ?? "Zenwoods"}`,
    title: post?.title ?? "Zenwoods blogs",
    photo: (post?.image ?? post?.hero)?.src,
  });
}
