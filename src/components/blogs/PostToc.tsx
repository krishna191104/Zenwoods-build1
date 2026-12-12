"use client";

import { useEffect, useId, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useSmoothScroll } from "@/components/motion";
import { cn } from "@/lib/cn";

export type TocItem = { id: string; text: string };

/** Clear the sticky header when jumping to a heading. */
const OFFSET = 112;

function useJump() {
  const { scrollTo } = useSmoothScroll();
  return (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - OFFSET;
    scrollTo(Math.max(0, top));
    history.replaceState(null, "", `#${id}`);
    el.focus({ preventScroll: true });
  };
}

/** Marks the section currently being read: the last heading that has reached the top of the reading area. */
function useActive(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = OFFSET + 48;
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);
  return active;
}

/**
 * "In this article" (Figma 355:23701): sticky list in the left column; the
 * section being read gets a wine bar and heading colour. Plain anchor links, so
 * it works without JavaScript.
 */
export function PostToc({ items, className }: { items: TocItem[]; className?: string }) {
  const active = useActive(items);
  const jump = useJump();
  return (
    <nav aria-labelledby="toc-title" className={className}>
      <p id="toc-title" className="type-label text-accent">
        In this article
      </p>
      <ol className="mt-4 flex flex-col border-l border-line">
        {items.map((item) => {
          const on = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={on ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  jump(item.id);
                }}
                className={cn(
                  "-ml-px block border-l-2 py-2 pl-4 type-body-sm transition-colors duration-fast",
                  on
                    ? "border-action-primary text-heading"
                    : "border-transparent text-muted hover:text-heading",
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Mobile (Figma 427:863): "Jump to section" select under the meta row. */
export function JumpToSection({ items, className }: { items: TocItem[]; className?: string }) {
  const id = useId();
  const active = useActive(items);
  const jump = useJump();
  return (
    <div className={cn("relative border-y border-line", className)}>
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-3 left-0 type-label text-accent"
      >
        Jump to section
      </label>
      <select
        id={id}
        value={active}
        onChange={(e) => jump(e.target.value)}
        className="min-h-11 w-full appearance-none bg-transparent pt-8 pr-10 pb-3 type-body-sm text-heading focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.text}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-heading"
      />
    </div>
  );
}
