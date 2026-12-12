import type { ComponentPropsWithoutRef } from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

type CloseButtonProps = ComponentPropsWithoutRef<"button"> & {
  /** "inverse" for use on wine surfaces. */
  tone?: "default" | "inverse";
};

/**
 * Close Button (Figma 431:1027). The single close for every panel, sheet, modal
 * and drawer: 40×40 SQUARE (radius 0, per rule 433:7168), 1px outline, 44×44
 * hit area. Figma draws "✕" as text; here it is an SVG so it renders the same
 * everywhere. Hover/focus are not drawn in Figma: hover uses the Outline
 * button's tint, focus the standard 2px ring.
 */
export function CloseButton({
  className,
  tone = "default",
  "aria-label": ariaLabel = "Close",
  ...rest
}: CloseButtonProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={cn(
        "hit-area inline-flex size-10 shrink-0 items-center justify-center rounded-none border",
        "transition-colors duration-fast ease-out",
        tone === "default"
          ? "border-line-strong text-heading hover:bg-tint-wine"
          : "border-line-inverse text-inverse hover:bg-surface-page hover:text-heading",
        className,
      )}
      {...rest}
    >
      <Icon name="x" size={16} strokeWidth={1.5} />
    </button>
  );
}
