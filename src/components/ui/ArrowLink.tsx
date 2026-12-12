import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

type ArrowLinkProps = Omit<ComponentPropsWithoutRef<typeof Link>, "className"> & {
  className?: string;
  /** Text style. Figma uses Title; smaller contexts can use "body". */
  size?: "title" | "body";
};

/**
 * Arrow Link (Figma 261:3365 + board 05 · 28). Title label in heading colour with a
 * terracotta arrow, gap 12. Hover: label underlines, arrow turns heading colour and
 * moves 4px right. Focus: 2px ring with radius 4.
 */
export function ArrowLink({ className, children, size = "title", ...rest }: ArrowLinkProps) {
  return (
    <Link
      className={cn(
        "group/arrow inline-flex min-h-11 items-center gap-3 rounded-[4px] text-heading",
        size === "title" ? "type-title" : "type-body",
        className,
      )}
      {...rest}
    >
      <span className="underline decoration-transparent decoration-from-font underline-offset-[0.15em] transition-[text-decoration-color] duration-fast group-hover/arrow:decoration-current">
        {children}
      </span>
      <Icon
        name="arrow-right"
        size={size === "title" ? 24 : 18}
        className="text-accent transition-[color,transform] duration-fast ease-out group-hover/arrow:translate-x-1 group-hover/arrow:text-heading motion-reduce:group-hover/arrow:translate-x-0"
      />
    </Link>
  );
}

/** Text link used in the footer and body copy: underline on hover. */
export function TextLink({
  className,
  ...rest
}: Omit<ComponentPropsWithoutRef<typeof Link>, "className"> & { className?: string }) {
  return (
    <Link
      className={cn(
        "underline decoration-transparent decoration-from-font underline-offset-[0.2em] transition-[text-decoration-color] duration-fast hover:decoration-current",
        className,
      )}
      {...rest}
    />
  );
}
