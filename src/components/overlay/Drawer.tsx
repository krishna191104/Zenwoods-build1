"use client";

import { AnimatePresence, motion as m } from "motion/react";
import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseButton } from "@/components/ui/CloseButton";
import { motion } from "@/lib/tokens/motion";
import { useOverlayBehaviour } from "./useOverlayBehaviour";
import { Scrim } from "./Scrim";
import { useMounted } from "@/hooks/useMounted";

type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Sticky footer (surface-alt, top hairline). */
  footer?: ReactNode;
  /** Horizontal padding: 24 (enquiry) or 28 (saved), as drawn. */
  inset?: 24 | 28;
};

/**
 * Drawer (desktop Enquiry / Saved panels, Figma 355:25165, 385:5638).
 * Right-anchored, 560 wide, full height, surface-raised, radius 0, no shadow.
 * Header (H3 + square Close) with a hairline, scrolling body, sticky footer.
 * Slides in from the right over 240ms; scrim fades in; focus trapped; Esc closes.
 */
export function Drawer({ open, onClose, title, children, footer, inset = 24 }: DrawerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  useOverlayBehaviour(open, ref, onClose);
  if (!mounted) return null;
  const px = inset === 24 ? "px-6" : "px-7";

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50" key="drawer">
          <Scrim onClick={onClose} />
          <m.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col bg-surface-raised outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: motion.duration.base, ease: motion.ease.out }}
          >
            <header className={`flex items-center justify-between border-b border-line py-6 ${px}`}>
              <h2 id="drawer-title" className="type-d-h3 text-heading">
                {title}
              </h2>
              <CloseButton onClick={onClose} />
            </header>
            <div className="flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
              {children}
            </div>
            {footer ? (
              <footer className={`border-t border-line bg-surface-alt py-6 ${px}`}>{footer}</footer>
            ) : null}
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
