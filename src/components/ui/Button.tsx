import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline" | "inverse" | "added";

/**
 * Button (Figma 261:3352 + states board 05 · 27). Sharp corners (radius 0),
 * 16/28 padding, Zenwoods/Button label.
 *
 * Primary  wine → hover primary-hover → pressed wine/900, disabled ivory/200
 * Outline  1px border-strong → hover tint-wine; pressed 2px border; disabled border-default
 * Inverse  ivory on wine bands → hover surface-alt → pressed tint-terracotta; disabled 40% opacity
 * Added    success state for "Add to enquiry list": olive (feedback/success) → hover olive/700
 * Pressed scales to 0.98 for 100ms. Focus: 2px ring outside (ivory ring on Inverse).
 * The outline border is drawn inset so all three variants are the same size.
 */
const base =
  "inline-flex min-h-11 items-center justify-center gap-2.5 rounded-none px-7 py-4 type-button " +
  "select-none transition-[background-color,color,box-shadow,transform] duration-fast ease-out " +
  "active:scale-[0.98] active:duration-100 motion-reduce:active:scale-100 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:pointer-events-none aria-disabled:pointer-events-none";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-action-primary text-inverse hover:bg-action-primary-hover active:bg-[var(--zw-burgundy-900)] " +
    "focus-visible:outline-line-focus " +
    "disabled:bg-action-disabled disabled:text-disabled aria-disabled:bg-action-disabled aria-disabled:text-disabled",
  outline:
    "bg-transparent text-heading inset-ring inset-ring-line-strong hover:bg-tint-wine hover:inset-ring-action-primary " +
    "active:inset-ring-2 focus-visible:inset-ring-0 focus-visible:outline-line-focus " +
    "disabled:text-disabled disabled:inset-ring-line aria-disabled:text-disabled aria-disabled:inset-ring-line",
  inverse:
    "bg-surface-page text-heading hover:bg-surface-alt active:bg-tint-terracotta " +
    "focus-visible:outline-line-inverse disabled:opacity-40 aria-disabled:opacity-40",
  added:
    "bg-feedback-success text-inverse hover:bg-[var(--zw-olive-700)] focus-visible:outline-line-focus",
};

type CommonProps = {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  /** Leading icon (e.g. the WhatsApp glyph at 18px). */
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function buttonClasses({
  variant = "primary",
  fullWidth,
  className,
}: Pick<CommonProps, "variant" | "fullWidth" | "className">) {
  return cn(base, variants[variant], fullWidth && "w-full", className);
}

type ButtonProps = CommonProps & ComponentPropsWithoutRef<"button">;

export function Button({ variant, fullWidth, icon, className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={buttonClasses({ variant, fullWidth, className })} {...rest}>
      {icon}
      {children}
    </button>
  );
}

type ButtonLinkProps = CommonProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, "className" | "children">;

export function ButtonLink({
  variant,
  fullWidth,
  icon,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, fullWidth, className })} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
