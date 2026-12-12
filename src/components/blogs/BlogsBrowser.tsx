"use client";

import { useState } from "react";
import { BlogCard, type BlogCardData } from "@/components/cards/BlogCard";
import { Reveal, RevealText } from "@/components/motion";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/Chip";

const PAGE = 6;

/**
 * "Latest guides and stories" (Figma 355:22937 / 426:880): category pills,
 * a three-column grid and "Load more articles". Every post is in the server
 * HTML; filtering only hides cards on the client.
 */
export function BlogsBrowser({
  posts,
  filters,
  eyebrow,
  heading,
}: {
  posts: BlogCardData[];
  filters: string[];
  eyebrow: string;
  heading: string;
}) {
  const [filter, setFilter] = useState(filters[0] ?? "All");
  const [shown, setShown] = useState(PAGE);
  const all = filter === filters[0];
  const visible = all ? posts : posts.filter((p) => p.category === filter);
  const page = visible.slice(0, shown);

  return (
    <section
      aria-labelledby="latest-title"
      className="bg-surface-raised px-4 py-12 md:px-8 lg:px-16 lg:py-[88px]"
    >
      <p className="flex items-center gap-2 type-label text-accent">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        {eyebrow}
      </p>
      <RevealText id="latest-title" className="mt-3 type-h2 text-heading">
        {heading}
      </RevealText>
      <div
        role="group"
        aria-label="Filter by topic"
        className="-mx-4 mt-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0"
      >
        {filters.map((f) => (
          <FilterChip
            key={f}
            selected={f === filter}
            selectedTone="olive"
            className="shrink-0"
            onClick={() => {
              setFilter(f);
              setShown(PAGE);
            }}
          >
            {f}
          </FilterChip>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? "article" : "articles"}
      </p>

      {page.length ? (
        <ul className="mt-8 grid gap-10 md:grid-cols-2 md:gap-x-6 lg:mt-10 lg:grid-cols-3 lg:gap-y-12">
          {page.map((p, i) => (
            <li key={p.slug}>
              <Reveal index={i % 3}>
                <BlogCard
                  post={p}
                  variant="listing"
                  sizes="(min-width: 1024px) 416px, (min-width: 768px) 50vw, 100vw"
                />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 type-body text-muted">
          No articles in this topic yet. Try another one, or ask us on WhatsApp.
        </p>
      )}

      {visible.length > shown ? (
        <div className="mt-10 flex justify-center lg:mt-14">
          <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>
            Load more articles
          </Button>
        </div>
      ) : null}
    </section>
  );
}
