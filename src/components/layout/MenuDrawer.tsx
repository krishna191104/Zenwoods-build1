"use client";

import { AnimatePresence, motion as m } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/icons/Icon";
import { useOverlayBehaviour } from "@/components/overlay/useOverlayBehaviour";
import { CloseButton } from "@/components/ui/CloseButton";
import { useMounted } from "@/hooks/useMounted";
import { usePieceCount } from "@/lib/store/pieces";
import { useUi } from "@/lib/store/ui";
import { motion } from "@/lib/tokens/motion";
import { isActive, primaryNav } from "./nav";
import { Logo } from "./Header";
import { useSiteData } from "./SiteData";
import { ChatOnWhatsApp } from "./WhatsAppLink";

/**
 * Menu Drawer / Mobile (Figma 414:904). Full screen, surface-page. Top bar
 * matches the header (logo stays put; close is the square Close Button). Nav
 * rows in Mobile/H2 with terracotta arrows; active row has an olive dot.
 * "Shop by room" chips; bottom block with Saved pieces, WhatsApp and a note.
 * Fades in over 240ms, focus trapped, Esc closes. Also used on tablet.
 */
export function MenuDrawer() {
  const open = useUi((s) => s.overlay === "menu");
  const close = useUi((s) => s.closeOverlay);
  const openOverlay = useUi((s) => s.openOverlay);
  const count = usePieceCount();
  const pathname = usePathname();
  const { categories } = useSiteData();
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  useOverlayBehaviour(open, ref, close);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          ref={ref}
          key="menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          tabIndex={-1}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-surface-page outline-none lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motion.duration.base, ease: motion.ease.out }}
          data-lenis-prevent
        >
          <div className="flex h-16 shrink-0 items-center justify-between px-5 md:h-[75px] md:px-8">
            <Logo />
            <CloseButton onClick={close} aria-label="Close menu" />
          </div>
          <nav aria-label="Main" className="px-5 pt-4 md:px-8">
            <ul>
              {primaryNav.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <li
                    key={item.href}
                    className={i < primaryNav.length - 1 ? "border-b border-line" : ""}
                  >
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className="flex items-center justify-between py-3.5 text-heading"
                    >
                      <span className="flex items-center gap-2.5 type-m-h2">
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full bg-surface-accent"
                          />
                        ) : null}
                        {item.label}
                      </span>
                      <Icon name="arrow-right" size={18} className="text-accent" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          {categories.length > 0 ? (
            <div className="flex flex-col gap-3 px-5 pt-6 md:px-8">
              <p className="type-label text-accent">Shop by room</p>
              <ul className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/collections?category=${c.slug}`}
                      onClick={close}
                      className="inline-flex min-h-11 items-center rounded-pill border border-line-strong px-3.5 py-2 type-body-sm text-heading transition-colors duration-fast hover:bg-tint-wine"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="flex-1" />
          <div className="mt-8 flex flex-col gap-4 bg-surface-alt px-5 pt-5 pb-8 md:px-8">
            <button
              type="button"
              onClick={() => openOverlay("saved")}
              className="flex min-h-11 items-center justify-between type-body text-heading"
            >
              Saved pieces ({count})
              <Icon name="arrow-right" size={18} className="text-accent" />
            </button>
            <ChatOnWhatsApp fullWidth />
            <p className="type-caption text-muted">
              Made to order for homes across Chennai. We reply on WhatsApp within a working day.
            </p>
          </div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
