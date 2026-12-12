"use client";

import { motion as m } from "motion/react";
import { motion } from "@/lib/tokens/motion";

/** Scrim: text-heading at 45%, fades in 240ms. Clicking it closes the overlay. */
export function Scrim({ onClick }: { onClick: () => void }) {
  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-0 bg-scrim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: motion.duration.base, ease: motion.ease.out }}
      onClick={onClick}
    />
  );
}
