"use client";

import Image from "next/image";
import { AnimatePresence, motion as m } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/icons/Icon";
import { useOverlayBehaviour } from "@/components/overlay/useOverlayBehaviour";
import { CloseButton } from "@/components/ui/CloseButton";
import { useMounted } from "@/hooks/useMounted";
import type { ImageRef } from "@/lib/content/types";
import { motion } from "@/lib/tokens/motion";

/** Full-screen photo viewer: arrows, ← → keys, swipe, Esc to close. */
export function Lightbox({
  images,
  index,
  onIndex,
  open,
  onClose,
  name,
}: {
  images: ImageRef[];
  index: number;
  onIndex: (i: number) => void;
  open: boolean;
  onClose: () => void;
  name: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const touchX = useRef<number | null>(null);
  useOverlayBehaviour(open, ref, onClose);
  const go = (d: number) => onIndex((index + d + images.length) % images.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndex((index + 1) % images.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, images.length, onIndex]);

  if (!mounted) return null;
  const img = images[index];
  return createPortal(
    <AnimatePresence>
      {open && img ? (
        <m.div
          ref={ref}
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photos`}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--zw-stone-900)] text-inverse outline-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motion.duration.base, ease: motion.ease.out }}
          onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between p-4">
            <p className="type-caption" aria-live="polite">
              {index + 1} / {images.length}
            </p>
            <CloseButton tone="inverse" onClick={onClose} data-autofocus />
          </div>
          <div className="relative flex-1">
            <Image src={img.src} alt={img.alt} fill sizes="100vw" className="object-contain" />
          </div>
          {images.length > 1 ? (
            <div className="flex justify-center gap-3 p-4">
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => go(d)}
                  aria-label={d < 0 ? "Previous photo" : "Next photo"}
                  className="inline-flex size-12 items-center justify-center rounded-full border border-line-inverse hover:bg-surface-page hover:text-heading"
                >
                  <Icon name={d < 0 ? "chevron-left" : "chevron-right"} size={18} />
                </button>
              ))}
            </div>
          ) : null}
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
