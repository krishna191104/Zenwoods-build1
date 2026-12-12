"use client";

import { AnimatePresence, motion as m } from "motion/react";
import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useToast, type Toast } from "@/lib/store/toast";
import { useUi } from "@/lib/store/ui";
import { motion } from "@/lib/tokens/motion";
import { cn } from "@/lib/cn";

/**
 * Toast (board 01 · 12). Single toast, bottom-left, 24px from the edges.
 * Wine (error: feedback-error) with ivory Body Small text; actions are
 * underlined Labels after 1×16 ivory dividers. Slides up 240ms. Stays 5s
 * (6s with Undo, 3s "Link copied", errors until dismissed), pauses on hover
 * or focus, closes on swipe or Esc. A new toast replaces the old one.
 */
export function Toaster() {
  const toast = useToast((s) => s.toast);
  const dismiss = useToast((s) => s.dismiss);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const remaining = useRef<number>(0);
  const started = useRef<number>(0);

  // Reset the clock for each new toast.
  useEffect(() => {
    remaining.current = toast?.duration ?? 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPaused(false);
  }, [toast?.id, toast?.duration]);

  useEffect(() => {
    if (!toast || toast.duration == null || paused) return;
    started.current = Date.now();
    const t = window.setTimeout(dismiss, remaining.current);
    return () => {
      window.clearTimeout(t);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started.current));
    };
  }, [toast, paused, dismiss]);

  // Esc closes the toast when no panel is open (panels own Esc while open).
  useEffect(() => {
    if (!toast) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !useUi.getState().overlay) dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toast, dismiss]);

  return (
    <div
      // Desktop: 24px from the bottom-left. Below 1024 the toast sits above the
      // WhatsApp FAB (16 + 56 + 16) so the two never overlap.
      className="pointer-events-none fixed right-4 bottom-[88px] left-4 z-[60] flex lg:right-auto lg:bottom-6 lg:left-6"
      role={toast?.tone === "error" ? "alert" : "status"}
      aria-live={toast?.tone === "error" ? "assertive" : "polite"}
    >
      <AnimatePresence mode="wait">
        {toast ? (
          <m.div
            key={toast.id}
            className={cn("pointer-events-auto", toastClasses(toast))}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: motion.duration.base, ease: motion.ease.out }}
            drag={reduced ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) dismiss();
            }}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <ToastContent toast={toast} onAction={dismiss} />
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

const toastClasses = (t: Pick<Toast, "thumb" | "tone">) =>
  cn(
    "flex items-center gap-3.5 rounded-[8px] py-2.5 pr-[18px] text-inverse",
    t.thumb ? "pl-2.5" : "pl-[18px]",
    t.tone === "error" ? "bg-feedback-error" : "bg-surface-inverse",
  );

function ToastContent({ toast: t, onAction }: { toast: Omit<Toast, "id">; onAction: () => void }) {
  return (
    <>
      {t.thumb ? (
        <Image
          src={t.thumb.src}
          alt=""
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-[6px] object-cover"
        />
      ) : null}
      {t.icon === "check" ? <Icon name="check" size={16} strokeWidth={1.6} /> : null}
      <p className="type-body-sm">{t.message}</p>
      {t.actions?.map((a) => (
        <Fragment key={a.label}>
          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-surface-page" />
          <button
            type="button"
            onClick={() => {
              a.onClick();
              onAction();
            }}
            className="hit-area shrink-0 type-label underline decoration-from-font underline-offset-[0.2em] focus-visible:outline-line-inverse"
          >
            {a.label}
          </button>
        </Fragment>
      ))}{" "}
    </>
  );
}

/** Static toast for /dev/components (no timer, no motion). */
export function ToastPreview({ toast }: { toast: Omit<Toast, "id"> }) {
  return (
    <div className={cn("inline-flex", toastClasses(toast))}>
      <ToastContent toast={toast} onAction={() => {}} />
    </div>
  );
}
