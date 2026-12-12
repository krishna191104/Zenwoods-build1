import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostBody, PostCta } from "@/components/blogs/PostBody";
import { JumpToSection, PostToc, type TocItem } from "@/components/blogs/PostToc";
import { ShareLinks } from "@/components/blogs/ShareLinks";
import { BlogCard, formatDate } from "@/components/cards/BlogCard";
import { Icon } from "@/components/icons/Icon";
import { Reveal, RevealText } from "@/components/motion";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/components/seo/JsonLd";
import { Cta } from "@/components/sections/home/Cta";
import { Chip } from "@/components/ui/Chip";
import { FaqItem } from "@/components/ui/FaqItem";
import { Photo } from "@/components/ui/Photo";
import { getPost, getPostDetails, getProducts, type PostDetail } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export async function generateStaticParams() {
  const posts = await getPostDetails();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt,
    },
  };
}

/** Editor's picks first, then the same category, then the newest. */
function relatedFor(post: PostDetail, all: PostDetail[]): PostDetail[] {
  const others = all.filter((p) => p.slug !== post.slug);
  const picked = post.relatedPosts
    .map((s) => others.find((p) => p.slug === s))
    .filter((p): p is PostDetail => Boolean(p));
  const fill = [...others.filter((p) => p.category === post.category), ...others];
  return [...new Set([...picked, ...fill])].slice(0, 3);
}

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <dt className="type-caption text-muted">{label}</dt>
      <dd className="type-caption text-heading">{children}</dd>
    </div>
  );
}

/** Blog post (Figma 355:23701 desktop, 427:863 mobile). */
export default async function BlogPostPage({ params }: PageProps<"/blogs/[slug]">) {
  const { slug } = await params;
  const [post, all, products] = await Promise.all([getPost(slug), getPostDetails(), getProducts()]);
  if (!post) notFound();

  // Posts still waiting for their article show the excerpt as the lede.
  const hasBody = post.body.length > 0;
  const blocks = hasBody ? post.body : [{ type: "lede" as const, text: post.excerpt }];
  const toc: TocItem[] = [
    ...blocks.flatMap((b) => (b.type === "h2" ? [{ id: b.id, text: b.text }] : [])),
    ...(post.faqs.length ? [{ id: "faqs", text: "FAQs" }] : []),
  ];
  const pieces = post.piecesMentioned
    .map((s) => products.find((p) => p.slug === s))
    .filter((p) => p !== undefined);
  const related = relatedFor(post, all);
  const path = `/blogs/${post.slug}`;

  const takeaways = post.keyTakeaways.length ? (
    <aside aria-labelledby="takeaways-title" className="rounded-card bg-surface-alt p-6 lg:p-8">
      <p id="takeaways-title" className="type-label text-accent">
        Key takeaways
      </p>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 type-body-sm text-body marker:text-accent">
        {post.keyTakeaways.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </aside>
  ) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.hero
      ? post.hero.src.startsWith("http")
        ? post.hero.src
        : absoluteUrl(post.hero.src)
      : undefined,
    datePublished: post.publishedAt || undefined,
    dateModified: post.updatedAt ?? (post.publishedAt || undefined),
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: "Zenwoods" },
    mainEntityOfPage: absoluteUrl(path),
  };

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="type-caption text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="inline-block py-1 hover:text-heading">
            Home
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link href="/blogs" className="inline-block py-1 hover:text-heading">
            Blogs
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>{post.category}</li>
      </ol>
    </nav>
  );

  return (
    <>
      <JsonLd
        data={[
          jsonLd,
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blogs", path: "/blogs" },
            { name: post.title, path },
          ]),
          ...(post.faqs.length ? [faqJsonLd(post.faqs)] : []),
        ]}
      />
      <article>
        <header className="px-4 pt-3 md:px-8 lg:grid lg:grid-cols-[240px_minmax(0,1fr)_200px] lg:gap-x-12 lg:px-16 lg:pt-10">
          <Link
            href="/blogs"
            className="hit-area inline-flex min-h-11 items-center gap-2 type-label text-accent hover:text-heading lg:col-start-1 lg:row-start-1 lg:self-start lg:pt-2"
          >
            <Icon name="arrow-right" size={16} aria-hidden="true" className="rotate-180" />
            Back to blogs
          </Link>
          <div className="mb-3 lg:hidden">{breadcrumb}</div>
          <RevealText
            as="h1"
            priority
            className="type-display text-heading lg:col-span-2 lg:col-start-2 lg:row-start-1"
          >
            {post.title}
          </RevealText>
          <div className="hidden lg:col-start-1 lg:row-start-2 lg:mt-8 lg:block">{breadcrumb}</div>

          <div className="mt-5 flex items-center gap-3 lg:col-span-2 lg:col-start-2 lg:row-start-2 lg:mt-8 lg:gap-6">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-inverse font-serif text-[15px] text-inverse"
            >
              {post.author.charAt(0)}
            </span>
            <p className="type-caption text-muted lg:hidden">
              <span className="text-heading">{post.author}</span>
              {post.publishedAt ? <> · {formatDate(post.publishedAt)}</> : null}
              {post.readTime ? <> · {post.readTime}</> : null}
            </p>
            <p className="hidden type-caption text-heading lg:block">{post.author}</p>
            <dl className="hidden flex-wrap items-center gap-x-6 gap-y-2 lg:flex">
              <div className="flex items-center gap-2">
                <dt className="type-caption text-muted">Category</dt>
                {post.categories.map((c) => (
                  <dd key={c}>
                    <Chip tone="default" className="py-1">
                      {c}
                    </Chip>
                  </dd>
                ))}
              </div>
              {post.publishedAt ? (
                <MetaItem label="Published">
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </MetaItem>
              ) : null}
              {post.updatedAt ? (
                <MetaItem label="Updated">
                  <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
                </MetaItem>
              ) : null}
              {post.readTime ? (
                <MetaItem label="Read">{post.readTime.replace(/ read$/, "")}</MetaItem>
              ) : null}
            </dl>
          </div>

          {toc.length > 1 ? <JumpToSection items={toc} className="mt-5 lg:hidden" /> : null}

          <div className="mt-6 lg:col-span-3 lg:mt-8 lg:border-t lg:border-line lg:pt-8">
            <Photo
              src={post.hero?.src}
              alt={post.hero?.alt ?? ""}
              priority
              sizes="(min-width: 1024px) 1312px, 100vw"
              frameClassName="-mx-4 aspect-[390/260] rounded-none md:mx-0 md:rounded-card lg:aspect-[1312/560]"
            />
          </div>
        </header>

        <div className="px-4 pt-8 pb-14 md:px-8 lg:grid lg:grid-cols-[240px_minmax(0,1fr)_200px] lg:gap-x-12 lg:px-16 lg:pt-14 lg:pb-[120px]">
          {toc.length ? (
            <PostToc items={toc} className="hidden lg:sticky lg:top-28 lg:block lg:self-start" />
          ) : (
            <div className="hidden lg:block" />
          )}

          <div className="mx-auto w-full max-w-[720px] lg:mx-0">
            <PostBody blocks={blocks} afterLede={takeaways} />

            {!hasBody ? (
              <div className="mt-8">
                <PostCta
                  heading="Want to know more?"
                  text="Ask us on WhatsApp. We are happy to talk sizes, materials and finishes."
                />
              </div>
            ) : null}

            {pieces.length ? (
              <section aria-labelledby="pieces-title" className="mt-10 lg:hidden">
                <h2 id="pieces-title" className="type-label text-accent">
                  Pieces mentioned
                </h2>
                <ul className="mt-3 flex flex-col divide-y divide-line border-y border-line">
                  {pieces.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/collections/${p.slug}`}
                        className="flex min-h-11 items-center gap-4 py-3"
                      >
                        <Photo
                          src={p.gallery[0]?.src}
                          alt=""
                          sizes="64px"
                          frameClassName="size-14 shrink-0 rounded-card-sm"
                        />
                        <span className="flex flex-col">
                          <span className="type-title text-heading">{p.name}</span>
                          <span className="type-caption text-muted">{p.shortLine}</span>
                        </span>
                        <Icon
                          name="chevron-right"
                          aria-hidden="true"
                          className="ml-auto shrink-0 text-heading"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {post.faqs.length ? (
              <section aria-labelledby="faqs" className="mt-12">
                <h2
                  id="faqs"
                  tabIndex={-1}
                  className="scroll-mt-28 type-h3 text-heading outline-none"
                >
                  Frequently asked questions
                </h2>
                <div
                  data-bg="dark"
                  className="mt-5 rounded-card bg-surface-accent px-5 py-2 text-inverse lg:px-8 lg:py-4"
                >
                  {post.faqs.map((f) => (
                    <FaqItem key={f.id} question={f.question} headingLevel={3}>
                      {f.answer}
                    </FaqItem>
                  ))}
                </div>
              </section>
            ) : null}

            {post.tags.length ? (
              <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2 lg:hidden">
                {post.tags.map((t) => (
                  <li key={t}>
                    <Chip tone="default">{t}</Chip>
                  </li>
                ))}
              </ul>
            ) : null}
            <ShareLinks
              title={post.title}
              path={path}
              layout="row"
              className="mt-6 flex items-center lg:hidden"
            />
          </div>

          <ShareLinks
            title={post.title}
            path={path}
            className="hidden lg:sticky lg:top-28 lg:block lg:self-start"
          />
        </div>
      </article>

      {related.length ? (
        <section
          aria-labelledby="related-title"
          className="bg-surface-alt py-14 lg:px-16 lg:py-[120px]"
        >
          <RevealText id="related-title" className="px-4 type-h2 text-heading md:px-8 lg:px-0">
            More from our blogs
          </RevealText>
          <ul className="mt-8 flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto px-4 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-8 lg:mt-12 lg:px-0">
            {related.map((p, i) => (
              <li key={p.slug} className="w-[78%] shrink-0 snap-start md:w-auto">
                <Reveal index={i}>
                  <BlogCard post={p} sizes="(min-width: 768px) 33vw, 80vw" />
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Cta />
    </>
  );
}
