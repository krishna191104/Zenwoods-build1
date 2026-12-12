"use client";

import type { ReactNode } from "react";
import { create } from "zustand";
import { motion } from "@/lib/tokens/motion";

/**
 * Toasts (board 01 · 12): bottom-left, one at a time; a new toast replaces the old.
 * 5s by default, 6s with Undo, 3s for "Link copied"; error toasts stay until
 * dismissed or retried. Pauses on hover, closes on swipe or Esc.
 */
export type ToastAction = { label: string; onClick: () => void };

export type Toast = {
  id: number;
  message: ReactNode;
  /** 32×32 thumbnail (saved / removed). */
  thumb?: { src: string; alt: string };
  /** Leading tick icon (added, copied). */
  icon?: "check";
  actions?: ToastAction[];
  tone?: "default" | "error";
  /** ms; null = stays until dismissed. */
  duration?: number | null;
};

type ToastState = {
  toast: Toast | null;
  show: (t: Omit<Toast, "id">) => void;
  dismiss: () => void;
};

let nextId = 1;

export const useToast = create<ToastState>()((set) => ({
  toast: null,
  show: (t) => {
    const hasUndo = t.actions?.some((a) => a.label.toLowerCase() === "undo");
    const duration =
      t.duration !== undefined
        ? t.duration
        : t.tone === "error"
          ? null
          : hasUndo
            ? motion.toast.withUndoMs
            : motion.toast.defaultMs;
    set({ toast: { ...t, duration, id: nextId++ } });
  },
  dismiss: () => set({ toast: null }),
}));

export const toast = (t: Omit<Toast, "id">) => useToast.getState().show(t);
