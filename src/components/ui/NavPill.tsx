import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type NavPillProps = Omit<ComponentPropsWithoutRef<typeof Link>, "className"> & {
  active?: boolean;
  className?: string;
};

/**
 * Nav Pill (Figma 261:3357 + board 05 · 28). Fully rounded, 7/16 padding, Caption.
 * Default: 1px stone/900 outline. Hover: tint-wine fill, outline darkens to wine.
 * Active: olive (surface/accent) fill, ivory text. Focus: outline replaced by a
 * 2px ring outside. The border is inset so active and default are the same height.
 */
export function NavPill({ active, className, children, ...rest }: NavPillProps) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex min-h-8 items-center rounded-pill px-4 py-[7px] type-caption",
        "transition-colors duration-fast ease-out focus-visible:outline-offset-2",
        active
          ? "bg-surface-accent text-inverse"
          : "text-body inset-ring inset-ring-[var(--zw-stone-900)] hover:bg-tint-wine hover:inset-ring-action-primary focus-visible:inset-ring-0",
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}
