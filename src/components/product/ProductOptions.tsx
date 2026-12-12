"use client";

import Image from "next/image";
import { AnimatePresence, motion as m } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { AddButton } from "@/components/ui/AddButton";
import { Button } from "@/components/ui/Button";
import { usePieceActions } from "@/hooks/usePieceActions";
import type { Product, Swatch } from "@/lib/content/types";
import { describeChoices, usePieces, type PieceChoices } from "@/lib/store/pieces";
import { useUi } from "@/lib/store/ui";
import { motion } from "@/lib/tokens/motion";
import { cn } from "@/lib/cn";

const pick = <T extends { isDefault?: boolean }>(list: T[]) =>
  list.find((o) => o.isDefault) ?? list[0];

function SwatchPicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Swatch[];
  value?: string;
  onChange: (s: Swatch) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <p id={id} className="type-caption text-heading">
        {label} — {value}
      </p>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.name === value;
          return (
            <button
              key={o.name}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={o.name}
              title={o.name}
              onClick={() => onChange(o)}
              className={cn(
                "hit-area size-[26px] rounded-full border transition-[border-color,border-width] duration-fast ease-out",
                on ? "border-2 border-accent" : "border-line hover:border-line-strong",
              )}
              style={{ backgroundColor: o.swatch }}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * Options card (desktop "Floating details card" 355:20412, mobile 417:863):
 * name, type, description, then numbered pickers for size, fabric and finish,
 * then "Add to enquiry list" and "Enquire on WhatsApp". No prices, no cart.
 *
 * When the card scrolls out of view a sticky enquiry bar (Figma 400:1089)
 * slides up with the current choices; "Edit" scrolls back to the card.
 */
export function ProductOptions({ product, className }: { product: Product; className?: string }) {
  const { addToEnquiry } = usePieceActions();
  const openOverlay = useUi((s) => s.openOverlay);
  const setStickyBarVisible = useUi((s) => s.setStickyBarVisible);
  const overlay = useUi((s) => s.overlay);
  const [localSize, setLocalSize] = useState(pick(product.sizeOptions)?.label);
  const [localFabric, setLocalFabric] = useState(pick(product.fabricOptions));
  const [localFinish, setLocalFinish] = useState(pick(product.finishOptions));

  // One entry per piece: once it is in the enquiry list, the list entry holds
  // the choices, and changing an option updates that entry.
  const saved = usePieces((s) => s.pieces.find((p) => p.id === product.id));
  const added = Boolean(saved);
  const size = saved?.size ?? localSize;
  const fabric = product.fabricOptions.find((o) => o.name === saved?.fabric?.name) ?? localFabric;
  const finish = product.finishOptions.find((o) => o.name === saved?.finish?.name) ?? localFinish;
  const update = (c: PieceChoices) => {
    if (saved) usePieces.getState().updateChoices(product.id, c);
  };
  const setSize = (v: string) => {
    setLocalSize(v);
    update({ size: v });
  };
  const setFabric = (o: Swatch) => {
    setLocalFabric(o);
    update({ fabric: { name: o.name, colour: o.swatch } });
  };
  const setFinish = (o: Swatch) => {
    setLocalFinish(o);
    update({ finish: { name: o.name, colour: o.swatch } });
  };
  const cardRef = useRef<HTMLDivElement>(null);
  const [past, setPast] = useState(false);

  const choices: PieceChoices = {
    size,
    fabric: fabric ? { name: fabric.name, colour: fabric.swatch } : undefined,
    finish: finish ? { name: finish.name, colour: finish.swatch } : undefined,
  };
  const piece = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: product.gallery[0]
      ? { src: product.gallery[0].src, alt: product.gallery[0].alt }
      : undefined,
    ...choices,
  };
  const summary = describeChoices(choices);
  const addLabel = added ? (
    <>
      <Icon name="check" size={16} strokeWidth={2} />
      Added to enquiry list
    </>
  ) : (
    "Add to enquiry list"
  );
  const onAdd = () => (added ? openOverlay("enquiry") : addToEnquiry(piece));
  const enquire = () => {
    usePieces.getState().add(piece);
    openOverlay("enquiry");
  };

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e) setPast(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const showBar = past && !overlay;
  useEffect(() => {
    setStickyBarVisible(showBar);
    return () => setStickyBarVisible(false);
  }, [showBar, setStickyBarVisible]);

  const short = product.displayName ?? product.name.split(" ")[0];
  let step = 0;

  return (
    <>
      <div
        className={cn(
          "flex flex-col gap-6 lg:gap-8 lg:rounded-[14px] lg:border lg:border-line lg:bg-surface-raised lg:p-6",
          className,
        )}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col-reverse gap-2 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-0.5">
              <h1 className="type-h2 text-heading">
                {short}
                {short !== product.name ? <span className="sr-only"> — {product.name}</span> : null}
              </h1>
              {product.typeLabel ? (
                <p className="type-caption text-muted">{product.typeLabel}</p>
              ) : null}
            </div>
            {product.eyebrow ? <p className="type-label text-accent">{product.eyebrow}</p> : null}
          </div>
          {product.description ? (
            <p className="type-body-sm text-body">{product.description}</p>
          ) : null}
        </div>

        <div ref={cardRef} className="flex flex-col gap-4">
          {product.sizeOptions.length ? (
            <div className="flex flex-col gap-2">
              <p id={`${product.id}-size`} className="type-caption text-heading">
                {++step} · Size — {size}
              </p>
              <div
                role="radiogroup"
                aria-labelledby={`${product.id}-size`}
                className="flex gap-1.5"
              >
                {product.sizeOptions.map((o) => {
                  const on = o.label === size;
                  return (
                    <button
                      key={o.label}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      title={o.dimensions}
                      onClick={() => setSize(o.label)}
                      className={cn(
                        "min-h-11 flex-1 rounded-[6px] border px-1.5 type-caption text-heading transition-colors duration-fast ease-out",
                        on
                          ? "border-surface-accent bg-tint-olive"
                          : "border-line-strong hover:bg-tint-wine",
                      )}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
          {product.fabricOptions.length ? (
            <SwatchPicker
              label={`${++step} · Fabric`}
              options={product.fabricOptions}
              value={fabric?.name}
              onChange={setFabric}
            />
          ) : null}
          {product.finishOptions.length ? (
            <SwatchPicker
              label={`${++step} · Finish`}
              options={product.finishOptions}
              value={finish?.name}
              onChange={setFinish}
            />
          ) : null}
          {step === 0 ? (
            <p className="type-body-sm text-body">
              Size, fabric and finish are made to your brief. Tell us what you have in mind and we
              will suggest options on WhatsApp.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3">
          {/* Stacked once added: the longer "Added" label needs the full width. */}
          <div
            className={cn(
              "flex flex-col-reverse gap-3 lg:gap-2",
              added ? "lg:flex-col" : "lg:flex-row",
            )}
          >
            <Button
              variant={added ? "added" : "outline"}
              onClick={onAdd}
              aria-label={added ? "Added to enquiry list. View your enquiry list" : undefined}
              className="lg:px-6"
            >
              {addLabel}
            </Button>
            <Button onClick={enquire} className="lg:flex-1 lg:px-6">
              Enquire on WhatsApp
            </Button>
          </div>
          <p className="text-center type-caption text-muted lg:hidden">
            Free to enquire. No payment or commitment.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {showBar ? (
          <m.aside
            key="sticky"
            aria-label="Enquire about this piece"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-raised px-4 py-3 md:px-8 lg:px-16 lg:py-4"
            style={{ marginBottom: "var(--cookie-bar-h, 0px)" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: motion.duration.base, ease: motion.ease.out }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                {piece.image ? (
                  <span className="relative hidden size-14 shrink-0 overflow-hidden rounded-[8px] bg-surface-media lg:block">
                    <Image
                      src={piece.image.src}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </span>
                ) : null}
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="truncate font-serif text-[17px] leading-[1.25] text-heading lg:type-title">
                    {product.name}
                  </p>
                  <p className="flex gap-3 type-caption text-muted">
                    {summary ? <span className="truncate">{summary}</span> : null}
                    <button
                      type="button"
                      onClick={() =>
                        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
                      }
                      className="hidden text-accent underline underline-offset-2 lg:inline"
                    >
                      Edit
                    </button>
                  </p>
                </div>
              </div>
              <div className="hidden items-center gap-3 lg:flex">
                <Button
                  variant={added ? "added" : "outline"}
                  onClick={onAdd}
                  aria-label={added ? "Added to enquiry list. View your enquiry list" : undefined}
                >
                  {addLabel}
                </Button>
                <Button onClick={enquire}>Enquire on WhatsApp</Button>
              </div>
            </div>
            <div className="mt-3 flex gap-2 lg:hidden">
              <AddButton piece={piece} shape="square" size={48} />
              <Button onClick={enquire} className="flex-1">
                Enquire on WhatsApp
              </Button>
            </div>
          </m.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
