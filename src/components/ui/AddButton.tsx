"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { usePieceActions } from "@/hooks/usePieceActions";
import { useIsSaved, type Piece } from "@/lib/store/pieces";
import { cn } from "@/lib/cn";

type AddButtonProps = {
  piece: Omit<Piece, "addedAt">;
  /**
   * "circle" floats on a photo (default, rule 433:7168).
   * "square" sits inside a component (mobile sticky bar, beside the CTA).
   */
  shape?: "circle" | "square";
  /** 36 on desktop cards, 32 on mobile cards, 48 in the mobile sticky bar. */
  size?: 32 | 36 | 48;
  className?: string;
  /** Show the saved state regardless of the list (for /dev/components). */
  forceSaved?: boolean;
};

/**
 * Add Button (Figma 386:5892 + board 01 · 11). Toggles saved / not saved.
 * Default: wine circle, ivory "+". Hover: primary-hover, tooltip after 300ms.
 * Added: olive fill and a tick, shows the saved toast. Focus: 3px ring outside.
 * Hit area 44×44.
 */
export function AddButton({
  piece,
  shape = "circle",
  size = 36,
  className,
  forceSaved,
}: AddButtonProps) {
  const isSaved = useIsSaved(piece.id);
  const saved = forceSaved ?? isSaved;
  const { toggleSave } = usePieceActions();
  const [tip, setTip] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const showTip = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTip(true), 300);
  };
  const hideTip = () => {
    window.clearTimeout(timer.current);
    setTip(false);
  };

  const label = saved ? `Remove ${piece.name} from saved pieces` : `Save ${piece.name}`;
  const tipText = saved ? "Saved · tap to remove" : "Save to your list";

  return (
    <span className={cn("inline-flex", className ?? "relative")}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={saved}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSave(piece);
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && showTip()}
        onPointerLeave={hideTip}
        onFocus={showTip}
        onBlur={hideTip}
        style={{ width: size, height: size }}
        className={cn(
          "hit-area inline-flex items-center justify-center",
          "transition-colors duration-fast ease-out focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-line-focus",
          shape === "circle" ? "rounded-full" : "rounded-none",
          shape === "square" && !saved
            ? "border border-line-strong bg-transparent text-heading hover:bg-tint-wine"
            : saved
              ? "bg-surface-accent text-inverse"
              : "bg-action-primary text-inverse hover:bg-action-primary-hover",
        )}
      >
        <Icon name={saved ? "check" : "plus"} size={size >= 36 ? 20 : 18} strokeWidth={1.5} />
      </button>
      {shape === "circle" ? (
        <span
          role="tooltip"
          aria-hidden={!tip}
          className={cn(
            "pointer-events-none absolute top-full right-0 z-10 mt-2 rounded-[6px] bg-surface-inverse px-2.5 py-1.5 type-caption whitespace-nowrap text-inverse",
            "transition-opacity duration-fast ease-out",
            tip ? "opacity-100" : "opacity-0",
          )}
        >
          {tipText}
        </span>
      ) : null}
    </span>
  );
}
