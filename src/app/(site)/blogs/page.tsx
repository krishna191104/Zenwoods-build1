import type { Metadata } from "next";
import Link from "next/link";
import { BlogsBrowser } from "@/components/blogs/BlogsBrowser";
import { RevealText } from "@/components/motion";
import { Cta } from "@/components/sections/home/Cta";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { getPosts } from "@/lib/content";
import raw from "../../../../sanity/seed/content.json";

export const metadata: Metadata = {
  title: "Blogs: guides, materials and stories",
  description:
    "Guides to sizing and choosing custom furniture, caring for wood and fabric in Chennai, and stories from our workshop and customers’ homes.",
  alternates: { canonical: "/blogs" },
};

const blog = raw.blog;

/** Blogs listing (Figma 355:22937 desktop, 426:880 mobile). */
export default async function BlogsPage() {
  const posts = await getPosts();
  const featured = posts.find((p) => p.featured) ?? posts[0];
  const rest = posts.filter((p) => p !== featured);

  return (
    <>
      <section
        aria-labelledby="blogs-title"
        className="px-4 pt-6 pb-12 md:px-8 lg:px-16 lg:pt-16 lg:pb-[72px]"
      >
        <RevealText
          as="h1"
          id="blogs-title"
          priority
          className="type-display text-heading lg:text-center"
        >
          {blog.listingHeading}
        </RevealText>

        {featured ? (
          <article className="zw-card mt-8 grid gap-6 lg:mt-14 lg:grid-cols-[minmax(0,640px)_minmax(0,1fr)] lg:gap-12">
            <Link
              href={`/blogs/${featured.slug}`}
              tabIndex={-1}
              aria-hidden="true"
              className="block"
            >
              <Photo
                src={featured.image?.src}
                alt=""
                priority
                sizes="(min-width: 1024px) 640px, 100vw"
                frameClassName="zw-card-media aspect-[4/3] w-full rounded-[14px] lg:aspect-[640/364]"
              />
            </Link>
            <div className="flex flex-col items-start gap-4 lg:py-2">
              <p className="type-label text-accent lg:hidden">Featured · {featured.category}</p>
              <span className="hidden lg:flex">
                <span className="bg-tint-terracotta px-2 py-1 type-caption text-heading">
                  {featured.category}
                </span>
              </span>
              <h2 className="zw-card-title type-h2 text-heading">
                <Link href={`/blogs/${featured.slug}`}>{featured.title}</Link>
              </h2>
              <p className="max-w-[480px] type-body-sm text-muted lg:type-body">
                {featured.excerpt}
              </p>
              <ButtonLink
                href={`/blogs/${featured.slug}`}
                className="mt-2 w-full md:w-auto lg:mt-auto"
              >
                Read more<span className="sr-only">: {featured.title}</span>
              </ButtonLink>
            </div>
          </article>
        ) : null}
      </section>

      <BlogsBrowser
        posts={rest}
        filters={blog.filters}
        eyebrow={blog.latestEyebrow}
        heading={blog.latestHeading}
      />
      <Cta />
    </>
  );
}
