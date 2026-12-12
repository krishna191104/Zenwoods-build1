import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type ChipTone = "inverse" | "default";

type ChipProps = ComponentPropsWithoutRef<"span"> & {
  /** "inverse" on coloured cards (Figma default); "default" on light surfaces. */
  tone?: ChipTone;
};

/**
 * Chip (Figma 261:3358). Option chip on coloured cards (size, fabric, finish).
 * Fully rounded, 7/14 padding, 1px border, Caption. Static label: no states.
 */
export function Chip({ tone = "inverse", className, ...rest }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill border px-3.5 py-[7px] type-caption whitespace-nowrap",
        tone === "inverse" ? "border-line-inverse text-inverse" : "border-line-strong text-heading",
        className,
      )}
      {...rest}
    />
  );
}

type FilterChipProps = ComponentPropsWithoutRef<"button"> & {
  selected?: boolean;
  /** Selected fill: wine (default) or olive (Blogs filters, like the nav pills). */
  selectedTone?: "wine" | "olive";
};

/**
 * Selectable filter pill (menu "Shop by room", collection filters).
 * 8/14 padding, Body Small, 1px border-strong; selected fills wine.
 */
export function FilterChip({
  selected,
  selectedTone = "wine",
  className,
  ...rest
}: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-11 items-center rounded-pill border border-line-strong px-3.5 py-2 type-body-sm",
        "transition-colors duration-fast ease-out",
        selected
          ? selectedTone === "olive"
            ? "border-transparent bg-surface-accent text-inverse"
            : "bg-action-primary text-inverse"
          : "text-heading hover:bg-tint-wine",
        className,
      )}
      {...rest}
    />
  );
}
