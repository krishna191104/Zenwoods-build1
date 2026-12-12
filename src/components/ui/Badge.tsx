import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Badge (Figma 90:783). Square-cornered label for customisation, category or
 * "Made to order". Never used for sales or discounts.
 * Figma variant names don't match their colours: "Burgundy" is terracotta text on
 * tint-wine, "Walnut" is olive text on tint-terracotta. Kept as named in Figma.
 */
const variants = {
  burgundy: "bg-tint-wine text-accent",
  walnut: "bg-tint-terracotta text-secondary",
  outline: "inset-ring inset-ring-line-strong text-body",
  inverse: "bg-surface-inverse text-inverse",
} as const;

type BadgeProps = ComponentPropsWithoutRef<"span"> & { variant?: keyof typeof variants };

export function Badge({ variant = "burgundy", className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-[5px] type-label",
        variants[variant],
        className,
      )}
      {...rest}
    />
  );
}

type EyebrowProps = ComponentPropsWithoutRef<"p"> & { style?: never; variant?: "label" | "script" };

/** Eyebrow (Figma 261:3364): caps label or Pinyon Script flourish, terracotta. */
export function Eyebrow({ variant = "label", className, ...rest }: EyebrowProps) {
  return (
    <p
      className={cn("text-accent", variant === "label" ? "type-label" : "type-script", className)}
      {...rest}
    />
  );
}
