"use client";

import { useState } from "react";
import { useSiteData } from "@/components/layout/SiteData";
import { Photo } from "@/components/ui/Photo";
import { usePieceActions } from "@/hooks/usePieceActions";
import { describeChoices, type Piece } from "@/lib/store/pieces";
import { cn } from "@/lib/cn";
import { EditChoices } from "./EditChoices";

/**
 * Enquiry Item / Compact row (Figma 383:4988; mobile 424:9869).
 * Desktop: 81px photo, 19px serif name, spec line with fabric/finish swatches.
 * Mobile: 72px photo, 17px name, plain caption spec line.
 * "Edit choices" opens the inline popover; "Remove" leaves at once with an Undo toast.
 */
export function EnquiryItem({ piece, last }: { piece: Piece; last?: boolean }) {
  const { remove } = usePieceActions();
  const [editing, setEditing] = useState(false);
  const { products } = useSiteData();
  const product = products.find((p) => p.slug === piece.slug);
  const editable =
    !!product &&
    product.sizeOptions.length + product.fabricOptions.length + product.finishOptions.length > 0;

  return (
    <li className={cn("relative py-4", !last && "border-b border-line")}>
      <div className="flex items-start gap-3.5 lg:gap-4">
        <Photo
          src={piece.image?.src}
          alt=""
          sizes="81px"
          frameClassName="size-[72px] shrink-0 rounded-[10px] lg:size-[81px] lg:rounded-[11.25px]"
          className="object-cover"
        />
        <div className="flex min-w-0 flex-col gap-1 lg:gap-3">
          <div className="flex flex-col gap-1 lg:gap-1.5">
            <p className="font-serif text-[17px] leading-[1.25] text-heading lg:text-[19px]">
              {piece.name}
            </p>
            <SpecLine piece={piece} />
          </div>
          <div className="flex items-center gap-5 pt-1.5 lg:gap-4 lg:pt-0">
            {editable ? (
              <button
                type="button"
                aria-expanded={editing}
                onClick={() => setEditing((v) => !v)}
                className="hit-area relative type-caption text-accent underline underline-offset-2"
              >
                Edit choices
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => remove(piece)}
              className="hit-area relative type-caption text-muted hover:text-heading"
            >
              Remove
              <span className="sr-only"> {piece.name}</span>
            </button>
          </div>
        </div>
      </div>
      {editing && product ? (
        <EditChoices piece={piece} product={product} onClose={() => setEditing(false)} />
      ) : null}
    </li>
  );
}

function SpecLine({ piece }: { piece: Piece }) {
  const text = describeChoices(piece);
  if (!text) return null;
  return (
    <>
      <p className="type-caption text-muted lg:hidden">{text}</p>
      <p className="hidden flex-wrap items-center gap-2 type-body-sm text-body lg:flex">
        {[
          piece.size ? <span key="s">{piece.size}</span> : null,
          piece.fabric ? <Swatched key="f" swatch={piece.fabric} /> : null,
          piece.finish ? <Swatched key="x" swatch={piece.finish} /> : null,
        ]
          .filter(Boolean)
          .flatMap((node, i) =>
            i === 0
              ? [node]
              : [
                  <span key={`d${i}`} aria-hidden="true" className="text-muted">
                    ·
                  </span>,
                  node,
                ],
          )}
      </p>
    </>
  );
}

function Swatched({ swatch }: { swatch: { name: string; colour?: string } }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {swatch.colour ? (
        <span
          aria-hidden="true"
          className="size-3.5 rounded-full border border-line-strong"
          style={{ backgroundColor: swatch.colour }}
        />
      ) : null}
      {swatch.name}
    </span>
  );
}
