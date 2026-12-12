"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { SiteData } from "@/components/layout/SiteData";
import { Button } from "@/components/ui/Button";
import { usePieces, type Piece, type PieceChoices } from "@/lib/store/pieces";
import { cn } from "@/lib/cn";

type ProductOptions = SiteData["products"][number];

/**
 * Edit choices popover (Figma 393:7308). Opens under the item, full list
 * width, surface-raised, 1px border-strong, radius 14, caret pointing at the
 * link, no shadow. Size as pills, fabric and finish as 32px swatches.
 * Esc or Cancel closes without saving.
 */
export function EditChoices({
  piece,
  product,
  onClose,
}: {
  piece: Piece;
  product: ProductOptions;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<PieceChoices>({
    size: piece.size,
    fabric: piece.fabric,
    finish: piece.finish,
  });
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("button")?.focus();
  }, []);

  const save = () => {
    usePieces.getState().updateChoices(piece.id, draft);
    onClose();
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
      className="relative mt-3 flex flex-col gap-8 rounded-[14px] border border-line-strong bg-surface-raised p-5"
    >
      <span
        aria-hidden="true"
        className="absolute -top-[6px] left-[100px] size-2.5 rotate-45 border-t border-l border-line-strong bg-surface-raised lg:left-[110px]"
      />
      <div className="flex items-center justify-between gap-4">
        <p id={titleId} className="type-title text-heading">
          Edit {piece.name}
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {product.sizeOptions.length > 0 ? (
          <Group label="Size">
            <div className="flex flex-wrap gap-2">
              {product.sizeOptions.map((o) => {
                const on = draft.size === o.label;
                return (
                  <button
                    key={o.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDraft((d) => ({ ...d, size: o.label }))}
                    className={cn(
                      "min-h-11 rounded-pill px-4 py-2 type-nav transition-colors duration-fast",
                      on
                        ? "bg-surface-accent text-inverse"
                        : "text-heading inset-ring inset-ring-line-strong hover:bg-tint-wine",
                    )}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </Group>
        ) : null}
        {product.fabricOptions.length > 0 ? (
          <Group label="Fabric" value={draft.fabric?.name}>
            <Swatches
              options={product.fabricOptions}
              value={draft.fabric?.name}
              onChange={(s) => setDraft((d) => ({ ...d, fabric: s }))}
            />
          </Group>
        ) : null}
        {product.finishOptions.length > 0 ? (
          <Group label="Finish" value={draft.finish?.name}>
            <Swatches
              options={product.finishOptions}
              value={draft.finish?.name}
              onChange={(s) => setDraft((d) => ({ ...d, finish: s }))}
            />
          </Group>
        ) : null}
      </div>
      <div className="flex gap-2.5">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={save}>
          Save changes
        </Button>
      </div>
    </div>
  );
}

function Group({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 flex items-baseline gap-2">
        <span className="type-label text-heading">{label}</span>
        {value ? <span className="type-caption text-muted">{value}</span> : null}
      </legend>
      {children}
    </fieldset>
  );
}

function Swatches({
  options,
  value,
  onChange,
}: {
  options: { name: string; swatch: string }[];
  value?: string;
  onChange: (s: { name: string; colour: string }) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((o) => {
        const on = value === o.name;
        return (
          <button
            key={o.name}
            type="button"
            aria-pressed={on}
            aria-label={o.name}
            title={o.name}
            onClick={() => onChange({ name: o.name, colour: o.swatch })}
            className="hit-area relative inline-flex size-8 items-center justify-center rounded-full"
          >
            <span
              className={cn(
                "size-8 rounded-full",
                on ? "border-2 border-line-strong" : "border border-line",
              )}
              style={{ backgroundColor: o.swatch }}
            />
          </button>
        );
      })}
    </div>
  );
}
