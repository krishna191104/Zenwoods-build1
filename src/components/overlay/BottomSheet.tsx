"use client";

import { AnimatePresence, motion as m, useDragControls } from "motion/react";
import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseButton } from "@/components/ui/CloseButton";
import { useMounted } from "@/hooks/useMounted";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { motion } from "@/lib/tokens/motion";
import { Scrim } from "./Scrim";
import { useOverlayBehaviour } from "./useOverlayBehaviour";

type SheetHeaderProps = {
  title: ReactNode;
  titleId?: string;
  onClose: () => void;
  onHandlePointerDown?: (e: React.PointerEvent) => void;
};

/**
 * Sheet Header (Figma 414:973). Handle 40×4 (border-strong) + title row:
 * Mobile/H3 title and the square Close Button. 10/20/14 padding, no hairline.
 * The handle is also the drag target for swipe-to-close.
 */
export function SheetHeader({ title, titleId, onClose, onHandlePointerDown }: SheetHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-5 pt-2.5 pb-3.5">
      <div
        className="flex h-4 w-full cursor-grab touch-none items-center justify-center active:cursor-grabbing"
        onPointerDown={onHandlePointerDown}
        aria-hidden="true"
      >
        <span className="h-1 w-10 rounded-sm bg-line-strong" />
      </div>
      <div className="flex w-full items-center justify-between">
        <h2 id={titleId} className="type-m-h3 text-heading">
          {title}
        </h2>
        <CloseButton onClick={onClose} />
      </div>
    </div>
  );
}

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** "full" = 32px from the top (enquiry, saved); "auto" = content height (filters, cookies). */
  height?: "full" | "auto";
};

/**
 * Bottom Sheet (mobile panels, Figma 424:8776, 424:9026, 430:922).
 * surface-raised, 20px top radius, slides up 240ms, scrim fades in.
 * Drag the handle down (or swipe fast) to close; Esc closes; focus trapped.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  height = "auto",
}: BottomSheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const reduced = useReducedMotion();
  const drag = useDragControls();
  useOverlayBehaviour(open, ref, onClose);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50" key="sheet">
          <Scrim onClick={onClose} />
          <m.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            tabIndex={-1}
            className={`absolute inset-x-0 bottom-0 flex max-h-[calc(100dvh-32px)] flex-col rounded-t-[20px] bg-surface-raised outline-none ${
              height === "full" ? "h-[calc(100dvh-32px)]" : ""
            }`}
            initial={reduced ? { opacity: 0 } : { y: "100%" }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: "100%" }}
            transition={{ duration: motion.duration.base, ease: motion.ease.out }}
            drag={reduced ? false : "y"}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            <SheetHeader
              title={title}
              titleId="sheet-title"
              onClose={onClose}
              onHandlePointerDown={(e) => drag.start(e)}
            />
            <div className="flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
              {children}
            </div>
            {footer ? (
              <footer className="border-t border-line bg-surface-alt px-5 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
                {footer}
              </footer>
            ) : null}
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
