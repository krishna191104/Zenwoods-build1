"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Input and Textarea (Figma 90:813 v1, replaced by board 05 · 29 "Inputs (new style)").
 * Label above (Zenwoods/Label), field 56px tall, 14/16 padding, radius 0
 * (the note says 6px; the drawn fields and the button rule say 0).
 *
 *   default  1px border-strong, placeholder muted
 *   hover    1px heading (same colour as default)
 *   focus    2px border-focus (drawn inset, so nothing moves)
 *   filled   value in heading colour
 *   error    2px feedback-error border, label + message in feedback-error;
 *            the message replaces the helper and is announced (aria-live)
 *   disabled surface-alt fill, border-default, disabled text, 70% opacity
 */
type FieldShellProps = {
  label: ReactNode;
  /** Shown after the label in Caption, e.g. "Optional". */
  hint?: ReactNode;
  helper?: ReactNode;
  error?: string | null;
  disabled?: boolean;
  /** "page" (new style, default) or "raised" (enquiry panel on surface-alt). */
  surface?: "page" | "raised";
  className?: string;
  children: (ids: { inputId: string; describedBy?: string; invalid: boolean }) => ReactNode;
};

export function FieldShell({
  label,
  hint,
  helper,
  error,
  disabled,
  className,
  children,
}: FieldShellProps) {
  const inputId = useId();
  const helperId = `${inputId}-help`;
  const invalid = Boolean(error);
  return (
    <div className={cn("flex flex-col gap-2", disabled && "opacity-70", className)}>
      <div className="flex items-baseline gap-1.5">
        <label
          htmlFor={inputId}
          className={cn(
            "type-label",
            invalid ? "text-feedback-error" : disabled ? "text-disabled" : "text-heading",
          )}
        >
          {label}
        </label>
        {hint ? <span className="type-caption text-muted">{hint}</span> : null}
      </div>
      {children({ inputId, describedBy: helper || error ? helperId : undefined, invalid })}
      <p
        id={helperId}
        aria-live="polite"
        className={cn("type-caption", invalid ? "text-feedback-error" : "text-muted")}
      >
        {invalid ? (
          <span className="inline-flex items-center gap-1.5">
            <AlertIcon />
            {error}
          </span>
        ) : (
          helper
        )}
      </p>
    </div>
  );
}

function AlertIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="5.9" />
      <path d="M7 4v3.5M7 9.6v.1" strokeLinecap="round" />
    </svg>
  );
}

export const fieldClasses = (invalid: boolean, surface: "page" | "raised" = "page") =>
  cn(
    "w-full rounded-none px-4 py-3.5 text-heading placeholder:text-muted",
    "transition-[box-shadow,background-color] duration-fast ease-out outline-none",
    surface === "page" ? "bg-surface-page" : "bg-surface-raised",
    invalid
      ? "inset-ring-2 inset-ring-feedback-error"
      : "inset-ring inset-ring-line-strong hover:inset-ring-heading focus:inset-ring-2 focus:inset-ring-line-focus",
    "disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-disabled disabled:inset-ring-line",
  );

type TextFieldProps = Omit<FieldShellProps, "children"> &
  Omit<ComponentProps<"input">, "className">;

export function TextField({
  label,
  hint,
  helper,
  error,
  surface,
  className,
  disabled,
  ...rest
}: TextFieldProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      helper={helper}
      error={error}
      disabled={disabled}
      className={className}
    >
      {({ inputId, describedBy, invalid }) => (
        <input
          id={inputId}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn(fieldClasses(invalid, surface), "h-14 type-body")}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

type TextAreaProps = Omit<FieldShellProps, "children"> &
  Omit<ComponentProps<"textarea">, "className">;

export function TextArea({
  label,
  hint,
  helper,
  error,
  surface,
  className,
  disabled,
  rows = 2,
  ...rest
}: TextAreaProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      helper={helper}
      error={error}
      disabled={disabled}
      className={className}
    >
      {({ inputId, describedBy, invalid }) => (
        <textarea
          id={inputId}
          rows={rows}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn(fieldClasses(invalid, surface), "min-h-18 resize-y type-body-sm")}
          {...rest}
        />
      )}
    </FieldShell>
  );
}
