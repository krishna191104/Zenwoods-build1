"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/icons/Icon";
import { useUi } from "@/lib/store/ui";
import { cn } from "@/lib/cn";
import { useGeneralWhatsAppLink } from "./SiteData";

const EDGE = 16;
const SIZE = 56;

/**
 * WhatsApp FAB (Figma 419:867), below 768px only (the tablet and desktop
 * headers carry the WhatsApp button). 56px circle, 16px from the bottom-right,
 * 2px ivory ring, no shadow. Opens WhatsApp directly with the general greeting.
 *
 * - Over any section marked data-bg="dark" (testimonials, CTA bands, footer)
 *   it cross-fades to the ivory variant (150ms). An IntersectionObserver
 *   watches a 1px line through the button's centre.
 * - Hidden while a sheet, the menu or the sticky enquiry bar is on screen.
 * - Moves up to sit 16px above the cookie bar while that shows (transform only).
 */
export function WhatsAppFab() {
  const href = useGeneralWhatsAppLink();
  const pathname = usePathname();
  const overlay = useUi((s) => s.overlay);
  const sticky = useUi((s) => s.stickyBarVisible);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const hits = new Set<Element>();
    const setup = () => {
      io?.disconnect();
      hits.clear();
      const centre = window.innerHeight - EDGE - SIZE / 2;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) hits.add(e.target);
            else hits.delete(e.target);
          }
          setDark(hits.size > 0);
        },
        { rootMargin: `-${centre}px 0px -${window.innerHeight - centre - 1}px 0px` },
      );
      document.querySelectorAll('[data-bg="dark"]').forEach((el) => io!.observe(el));
    };
    setup();
    window.addEventListener("resize", setup);
    return () => {
      window.removeEventListener("resize", setup);
      io?.disconnect();
    };
  }, [pathname]);

  const hidden = overlay !== null || sticky;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp (opens WhatsApp)"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      style={{ transform: "translateY(calc(-1 * var(--cookie-bar-h, 0px)))" }}
      className={cn(
        "fixed right-4 bottom-4 z-30 inline-flex size-14 items-center justify-center rounded-full outline-2 outline-surface-page md:hidden",
        "transition-[background-color,color,opacity,transform] duration-base ease-out",
        "focus-visible:outline-offset-2 focus-visible:outline-line-focus",
        dark ? "bg-surface-page text-heading" : "bg-action-primary text-inverse",
        hidden ? "pointer-events-none opacity-0" : "opacity-100",
      )}
    >
      <WhatsAppIcon size={26} />
    </a>
  );
}
