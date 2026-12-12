"use client";

import { useEffect, useState, type RefObject } from "react";

/** Becomes true once the element enters the viewport, then stops observing. */
export function useInViewOnce<T extends Element>(
  ref: RefObject<T | null>,
  options: IntersectionObserverInit = { rootMargin: "0px 0px -15% 0px" },
): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // options are expected to be stable literals
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, inView]);
  return inView;
}

/** True if the element is at least partly inside the current viewport. */
export function isInViewport(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}
