"use client";

import { useState } from "react";
import { BottomSheet } from "@/components/overlay/BottomSheet";
import { Button } from "@/components/ui/Button";
import type { Category, Product } from "@/lib/content/types";
import { cn } from "@/lib/cn";
import { apply, EMPTY, FINISHES, matches, SORTS, WIDTHS, type Filters } from "./filters";

function Option({
  selected,
  disabled,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center rounded-pill px-3.5 py-2 type-body-sm transition-colors duration-fast ease-out",
        selected
          ? "bg-surface-accent text-inverse"
          : "text-heading inset-ring inset-ring-line-strong hover:bg-tint-wine",
        "disabled:text-disabled disabled:inset-ring-line disabled:hover:bg-transparent",
      )}
    >
      {children}
    </button>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 type-label text-accent">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/**
 * Filters sheet (Figma 416:1244). Choices are a draft until "Show N pieces";
 * the button counts live. Options with no matching piece are disabled.
 */
export function FilterSheet({
  open,
  onClose,
  value,
  onApply,
  products,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  value: Filters;
  onApply: (f: Filters) => void;
  products: Product[];
  categories: Category[];
}) {
  const [draft, setDraft] = useState(value);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(value);
  }
  const count = apply(products, draft).length;
  const would = (patch: Partial<Filters>) =>
    products.filter((p) => matches(p, { ...draft, ...patch })).length;
  const toggle = <K extends "category" | "finish" | "width">(k: K, v: string) =>
    setDraft((d) => ({ ...d, [k]: d[k] === v ? null : v }));

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setDraft({ ...EMPTY, sort: draft.sort })}
            className="type-button text-heading underline underline-offset-4"
          >
            Clear all
          </button>
          <Button
            className="flex-1"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {count === 1 ? "Show 1 piece" : `Show ${count} pieces`}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-7 px-5 pt-2 pb-6">
        <Group title="Category">
          <Option
            selected={!draft.category}
            onClick={() => setDraft((d) => ({ ...d, category: null }))}
          >
            All · {would({ category: null })}
          </Option>
          {categories.map((c) => {
            const n = would({ category: c.slug });
            return (
              <Option
                key={c.slug}
                selected={draft.category === c.slug}
                disabled={n === 0}
                onClick={() => toggle("category", c.slug)}
              >
                {c.shortLabel ?? c.name} · {n}
              </Option>
            );
          })}
        </Group>
        <Group title="Wood finish">
          {FINISHES.map((f) => (
            <Option
              key={f}
              selected={draft.finish === f}
              disabled={draft.finish !== f && would({ finish: f }) === 0}
              onClick={() => toggle("finish", f)}
            >
              {f}
            </Option>
          ))}
        </Group>
        <Group title="Width">
          {WIDTHS.map((w) => (
            <Option
              key={w.id}
              selected={draft.width === w.id}
              disabled={draft.width !== w.id && would({ width: w.id }) === 0}
              onClick={() => toggle("width", w.id)}
            >
              {w.label}
            </Option>
          ))}
        </Group>
        <fieldset className="flex flex-col">
          <legend className="mb-3 type-label text-accent">Sort by</legend>
          {SORTS.map((s) => (
            <label
              key={s.id}
              className="flex min-h-11 cursor-pointer items-center gap-3 type-body text-heading"
            >
              <input
                type="radio"
                name="sort"
                value={s.id}
                checked={draft.sort === s.id}
                onChange={() => setDraft((d) => ({ ...d, sort: s.id }))}
                className="size-5 accent-[var(--surface-accent)]"
              />
              {s.label}
            </label>
          ))}
        </fieldset>
      </div>
    </BottomSheet>
  );
}
