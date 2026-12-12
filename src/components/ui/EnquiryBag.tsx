"use client";

import { useEffect, useRef, useState } from "react";
import { BagIcon } from "@/components/icons/Icon";
import { usePieceCount } from "@/lib/store/pieces";
import { useUi } from "@/lib/store/ui";
import { cn } from "@/lib/cn";

type EnquiryBagProps = {
  /** 46 in the desktop/tablet header, 40 on mobile. */
  size?: 40 | 46;
  /** Override the count (for /dev/components). */
  count?: number;
  onClick?: () => void;
  className?: string;
};

/** "0" hidden, 1–9 as a number, 10 or more as "9+". */
export function formatCount(n: number): string | null {
  if (n <= 0) return null;
  return n > 9 ? "9+" : String(n);
}

/**
 * Enquiry Bag (Figma 357:1373 + board 01 · 13). Circle with 1px border-strong,
 * 22px bag icon, 20px terracotta count badge overhanging top-right.
 * On add: bumps 1 → 1.15 → 1 over 300ms (ease-out); with reduced motion only
 * the number changes. With pieces it opens the Enquiry panel; empty, it opens
 * the empty state (behaviour spec 384:5638).
 */
export function EnquiryBag({
  size = 46,
  count: countOverride,
  onClick,
  className,
}: EnquiryBagProps) {
  const storeCount = usePieceCount();
  const count = countOverride ?? storeCount;
  const openOverlay = useUi((s) => s.openOverlay);
  const bumpKey = useUi((s) => s.bagBump);
  const [bumping, setBumping] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    setBumping(true);
    const t = window.setTimeout(() => setBumping(false), 300);
    return () => window.clearTimeout(t);
  }, [bumpKey]);

  const badge = formatCount(count);
  const small = size === 40;

  return (
    <button
      type="button"
      onClick={onClick ?? (() => openOverlay(count > 0 ? "enquiry" : "saved"))}
      aria-label={
        count > 0
          ? `Your enquiry list, ${count} ${count === 1 ? "piece" : "pieces"}`
          : "Your enquiry list, empty"
      }
      style={{ width: size, height: size }}
      className={cn(
        "hit-area relative inline-flex shrink-0 items-center justify-center rounded-full border border-line-strong text-heading",
        "transition-colors duration-fast ease-out hover:bg-tint-wine",
        bumping && "zw-bump",
        className,
      )}
    >
      <BagIcon size={small ? 19 : 22} />
      {badge ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute -top-1 -right-1 inline-flex items-center justify-center rounded-full bg-surface-warm font-sans font-semibold text-inverse",
            small ? "size-[18px] text-[10px]" : "size-5 text-[11px]",
          )}
        >
          {badge}
        </span>
      ) : null}
    </button>
  );
}
