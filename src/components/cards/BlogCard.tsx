import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";

export type BlogCardData = {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  /** ISO date */
  publishedAt: string;
  image?: { src: string; alt: string } | null;
};

export function formatDate(iso: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

/**
 * Blog Card (Figma 372:3376). 4:3 photo r14; meta Label in terracotta
 * ("Guides · 5 min read"); title H3; excerpt Body Small muted; date Caption.
 * Hover: photo zooms to 1.04 inside its frame, title underlines.
 *
 * "listing" (Blogs page, 355:22937): category tag, smaller title and excerpt.
 * On mobile (426:880) it also shows the read time and date.
 */
export function BlogCard({
  post,
  className,
  variant = "default",
  headingLevel = 3,
  sizes = "(min-width: 1024px) 400px, 100vw",
}: {
  post: BlogCardData;
  className?: string;
  variant?: "default" | "listing";
  headingLevel?: 2 | 3;
  sizes?: string;
}) {
  const H = `h${headingLevel}` as const;
  const meta = [post.category, post.readTime].filter(Boolean).join(" · ");
  if (variant === "listing") {
    return (
      <article className={cn("zw-card", className)}>
        <Link
          href={`/blogs/${post.slug}`}
          className="flex flex-col items-start gap-3 rounded-card-sm focus-visible:outline-offset-4"
        >
          <Photo
            src={post.image?.src}
            alt={post.image?.alt ?? ""}
            sizes={sizes}
            frameClassName="zw-card-media mb-1 aspect-[4/3] w-full rounded-[14px] lg:aspect-[416/280]"
          />
          <span className="hidden md:flex">
            <span className="bg-tint-terracotta px-2 py-1 type-caption text-heading">
              {post.category}
            </span>
          </span>
          <p className="type-label text-accent md:hidden">{meta}</p>
          <H className="zw-card-title type-h3 text-heading lg:type-title">{post.title}</H>
          <p className="type-body-sm text-muted">{post.excerpt}</p>
          {post.publishedAt ? (
            <time dateTime={post.publishedAt} className="type-caption text-muted md:hidden">
              {formatDate(post.publishedAt)}
            </time>
          ) : null}
        </Link>
      </article>
    );
  }
  return (
    <article className={cn("zw-card", className)}>
      <Link
        href={`/blogs/${post.slug}`}
        className="flex flex-col items-start gap-3.5 rounded-card-sm focus-visible:outline-offset-4"
      >
        <Photo
          src={post.image?.src}
          alt={post.image?.alt ?? ""}
          sizes={sizes}
          frameClassName="zw-card-media aspect-[4/3] w-full rounded-[14px]"
        />
        <p className="type-label text-accent">{meta}</p>
        <H className="zw-card-title type-h3 text-heading">{post.title}</H>
        <p className="type-body-sm text-muted">{post.excerpt}</p>
        {post.publishedAt ? (
          <time dateTime={post.publishedAt} className="type-caption text-muted">
            {formatDate(post.publishedAt)}
          </time>
        ) : null}
      </Link>
    </article>
  );
}
