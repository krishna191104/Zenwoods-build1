"use client";

import { AnimatePresence, motion as m } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { motion } from "@/lib/tokens/motion";
import { cn } from "@/lib/cn";

type FaqItemProps = {
  question: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** "inverse" for olive/dark bands (Figma default); "default" on light pages. */
  tone?: "inverse" | "default";
  /** Heading level for the question (keeps the page outline correct). */
  headingLevel?: 2 | 3 | 4;
};

/**
 * FAQ Item (Figma 266:1523 + board 05 · 31). The whole question row is the
 * button. 40×40 SQUARE toggle (radius 0): closed = outline "+", open = filled
 * ivory with a heading-colour "−". Hover: question underlines and the square
 * fills (with the plus switched to heading colour; in Figma it stays ivory and
 * disappears). Focus ring wraps the row (radius 4).
 *
 * The answer opens with a height + opacity animation (Motion, 240ms). This is
 * the one place height animates: it is user-initiated, so it does not count as
 * layout shift. Reduced motion: opacity only.
 */
export function FaqItem({
  question,
  children,
  defaultOpen = false,
  tone = "inverse",
  headingLevel = 3,
}: FaqItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const H = `h${headingLevel}` as "h3";
  const inverse = tone === "inverse";

  return (
    <div
      className={cn(
        "border-b py-6",
        inverse ? "border-line-inverse text-inverse" : "border-line text-heading",
      )}
    >
      <H className="m-0">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-answer`}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "group/faq flex w-full items-center gap-8 rounded-[4px] text-left",
            inverse ? "focus-visible:outline-line-inverse" : "focus-visible:outline-line-focus",
          )}
        >
          <span className="flex-1 type-title underline decoration-transparent decoration-from-font underline-offset-[0.15em] transition-[text-decoration-color] duration-fast group-hover/faq:decoration-current">
            {question}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-10 shrink-0 items-center justify-center rounded-[99px] border transition-colors duration-fast ease-out",
              inverse ? "border-line-inverse" : "border-line-strong",
              open
                ? inverse
                  ? "bg-surface-page text-heading"
                  : "bg-surface-inverse text-inverse"
                : inverse
                  ? "group-hover/faq:bg-surface-page group-hover/faq:text-heading"
                  : "group-hover/faq:bg-tint-wine",
            )}
          >
            <Icon name={open ? "minus" : "plus"} size={16} strokeWidth={1.875} />
          </span>
        </button>
      </H>
      <AnimatePresence initial={false}>
        {open ? (
          <m.div
            id={`${id}-answer`}
            role="region"
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: motion.duration.base, ease: motion.ease.out }}
            className="overflow-hidden"
          >
            <div className="max-w-[570px] pt-3.5 type-body">{children}</div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
