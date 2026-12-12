"use client";

import { AnimatePresence, motion as m } from "motion/react";
import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseButton } from "@/components/ui/CloseButton";
import { useMounted } from "@/hooks/useMounted";
import { motion } from "@/lib/tokens/motion";
import { Scrim } from "./Scrim";
import { useOverlayBehaviour } from "./useOverlayBehaviour";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

/**
 * Centred modal (Cookie Preferences / Desktop, Figma 430:889): 560 wide,
 * surface-raised, 1px border-default, radius 16, padding 32. Fades and rises
 * 8px over 240ms; scrim fades in; focus trapped; Esc closes.
 */
export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  useOverlayBehaviour(open, ref, onClose);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6" key="modal">
          <Scrim onClick={onClose} />
          <m.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            tabIndex={-1}
            className="relative flex max-h-[calc(100dvh-48px)] w-full max-w-[560px] flex-col gap-2 overflow-y-auto rounded-card border border-line bg-surface-raised p-8 outline-none"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: motion.duration.base, ease: motion.ease.out }}
          >
            <div className="flex items-center justify-between gap-4">
              <h2 id="modal-title" className="type-d-h3 text-heading">
                {title}
              </h2>
              <CloseButton onClick={onClose} />
            </div>
            {children}
            {footer ? <div className="pt-4">{footer}</div> : null}
          </m.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
