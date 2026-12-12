"use client";

import { cn } from "@/lib/cn";

type ToggleProps = {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  /** Locked on (e.g. Essential cookies): olive track at 60% opacity, can't change. */
  locked?: boolean;
  /** Accessible name, e.g. the category it controls. */
  label: string;
  id?: string;
  className?: string;
};

/**
 * Toggle (Figma 430:869). 44×24 pill track, 18px ivory knob with a 3px inset.
 * Locked = olive track at 60% opacity.
 * → Open questions. Locked = olive track at 60% opacity.
 * Rendered as role="switch" with a 44px hit area.
 */
export function Toggle({ checked, onChange, locked, label, id, className }: ToggleProps) {
  const on = locked || checked;
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={on}
      aria-disabled={locked || undefined}
      aria-label={label}
      onClick={() => !locked && onChange?.(!checked)}
      className={cn(
        "hit-area relative inline-flex h-6 w-11 shrink-0 items-center rounded-pill px-[3px]",
        "transition-colors duration-fast ease-out",
        locked
          ? "cursor-not-allowed bg-surface-accent opacity-60"
          : on
            ? "bg-action-primary"
            : "bg-muted",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-[18px] rounded-full bg-surface-page transition-transform duration-fast ease-out",
          on ? "translate-x-5" : "translate-x-0",
        )}
      />
    </button>
  );
}
