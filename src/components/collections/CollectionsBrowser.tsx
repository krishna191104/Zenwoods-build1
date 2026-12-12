"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/cards/ProductCard";
import { Icon } from "@/components/icons/Icon";
import { Reveal, RevealText } from "@/components/motion";
import { Button } from "@/components/ui/Button";
import type { Category, Product } from "@/lib/content/types";
import { cn } from "@/lib/cn";
import { FilterSheet } from "./FilterSheet";
import { apply, countWord, EMPTY, SORTS, type Filters, type SortId } from "./filters";

const PAGE = 12;

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "relative inline-flex min-h-9 shrink-0 items-center rounded-pill px-4 py-[7px] type-caption whitespace-nowrap",
        "transition-colors duration-fast ease-out after:absolute after:inset-x-0 after:-inset-y-1",
        active
          ? "bg-surface-accent text-inverse"
          : "text-body inset-ring inset-ring-[var(--zw-stone-900)] hover:bg-tint-wine hover:inset-ring-action-primary",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Collections listing (Figma 359:1538 / mobile 416:863). Category tabs with
 * counts, sort, a Filters sheet on mobile, and "Load more". The category lives
 * in the URL (?category=…) so Home and the menu can link straight to a room.
 */
export function CollectionsBrowser({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [categoryState, setCategoryState] = useState<string | null>(null);
  const [extra, setExtra] = useState<Omit<Filters, "category">>(EMPTY);
  const [shown, setShown] = useState(PAGE);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Read ?category= after hydration, so the server HTML always lists every piece.
  useEffect(() => {
    const sync = () =>
      setCategoryState(new URLSearchParams(window.location.search).get("category"));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const category = categories.some((c) => c.slug === categoryState) ? categoryState : null;
  const filters: Filters = { ...extra, category };
  const list = useMemo(
    () => apply(products, filters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, category, extra],
  );
  const current = categories.find((c) => c.slug === category);
  const extraCount = (extra.finish ? 1 : 0) + (extra.width ? 1 : 0);

  const setCategory = (slug: string | null) => {
    const q = new URLSearchParams(window.location.search);
    if (slug) q.set("category", slug);
    else q.delete("category");
    setShown(PAGE);
    setCategoryState(slug);
    window.history.replaceState(null, "", q.size ? `?${q}` : "/collections");
  };

  const countIn = (slug: string | null) =>
    apply(products, { ...extra, category: slug, sort: "featured" }).length;

  return (
    <>
      <div className="flex flex-col gap-3 px-4 pt-4 pb-6 md:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-16 lg:pt-16 lg:pb-12">
        <div className="flex flex-col gap-3 lg:gap-4">
          <nav aria-label="Breadcrumb" className="type-caption text-muted">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="inline-block py-1 hover:text-heading">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-heading">
                Collections
              </li>
            </ol>
          </nav>
          <RevealText as="h1" priority className="type-display text-heading">
            {current ? current.name : "All furniture"}
          </RevealText>
        </div>
        <p className="type-body text-muted lg:max-w-[400px]">
          {countWord(countIn(category))} designs to start from. Every piece is made to order in your
          size, upholstery and finish.
        </p>
      </div>

      <div className="px-4 md:px-8 lg:px-16">
        <div className="flex flex-col gap-4 border-line lg:flex-row lg:items-center lg:justify-between lg:border-b lg:pb-6">
          <div
            role="group"
            aria-label="Category"
            className="-mx-4 flex [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 py-1 md:-mx-8 md:px-8 lg:mx-0 lg:px-0"
          >
            <Tab active={!category} onClick={() => setCategory(null)}>
              All · {countIn(null)}
            </Tab>
            {categories.map((c) => (
              <Tab key={c.slug} active={category === c.slug} onClick={() => setCategory(c.slug)}>
                {c.name} · {countIn(c.slug)}
              </Tab>
            ))}
          </div>
          <div className="flex items-center justify-between gap-5">
            <p className="type-caption text-muted" aria-live="polite">
              {list.length === 1 ? "1 Product" : `${list.length} Products`}
            </p>
            {/* Mobile: the pill opens the Filters sheet. */}
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-pill px-4 type-caption text-body inset-ring inset-ring-line-strong hover:bg-tint-wine lg:hidden"
            >
              Sort: {SORTS.find((s) => s.id === extra.sort)!.label}
              {extraCount ? ` · ${extraCount} filter${extraCount > 1 ? "s" : ""}` : ""}
              <Icon name="chevron-down" size={14} />
            </button>
            {/* Desktop: a native select, styled as the pill. */}
            <label className="relative hidden lg:inline-flex">
              <span className="sr-only">Sort</span>
              <select
                value={extra.sort}
                onChange={(e) => setExtra((x) => ({ ...x, sort: e.target.value as SortId }))}
                className="min-h-10 cursor-pointer appearance-none rounded-pill bg-transparent py-2 pr-9 pl-4 type-caption text-body inset-ring inset-ring-line-strong hover:bg-tint-wine"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    Sort: {s.label}
                  </option>
                ))}
              </select>
              <Icon
                name="chevron-down"
                size={14}
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
              />
            </label>
          </div>
        </div>

        {/* Keeps the outline h1 → h2 → h3 (product names) for screen readers. */}
        <h2 className="sr-only">Pieces</h2>
        {list.length === 0 ? (
          <div className="flex flex-col items-start gap-4 py-16">
            <p className="type-title text-heading">No pieces match these filters.</p>
            <Button variant="outline" onClick={() => setExtra(EMPTY)}>
              Clear filters
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 pt-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-11 lg:pt-10">
            {list.slice(0, shown).map((p, i) => (
              <li key={p.id}>
                <Reveal index={i % 4}>
                  <ProductCard
                    priority={i < 4}
                    product={{
                      id: p.id,
                      slug: p.slug,
                      name: p.name,
                      shortLine: p.shortLine,
                      image: p.gallery[0] ?? null,
                    }}
                  />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
        {list.length > shown ? (
          <div className="flex justify-center pt-10 pb-6 lg:pt-11">
            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setShown((n) => n + PAGE)}
            >
              Load more products
            </Button>
          </div>
        ) : null}
        <div className="pb-14 lg:pb-24" />
      </div>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        value={filters}
        products={products}
        categories={categories}
        onApply={(f) => {
          setExtra({ finish: f.finish, width: f.width, sort: f.sort });
          setShown(PAGE);
          if (f.category !== category) setCategory(f.category);
        }}
      />
    </>
  );
}
