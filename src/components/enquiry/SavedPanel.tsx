"use client";

import Link from "next/link";
import { BagIcon } from "@/components/icons/Icon";
import { useSiteData, useGeneralWhatsAppLink } from "@/components/layout/SiteData";
import { Panel } from "@/components/overlay/Panel";
import { AddButton } from "@/components/ui/AddButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { usePieces } from "@/lib/store/pieces";
import { useUi } from "@/lib/store/ui";
import { EnquiryItem } from "./EnquiryItem";

/**
 * Saved panel (desktop 385:5638 / empty 385:6021; mobile 424:9026 / 424:9398).
 * Title "Saved pieces" (the desktop frame says "Saved products"; the empty
 * state and mobile say "Saved pieces"). Side padding 28 as drawn.
 */
export function SavedPanel() {
  const open = useUi((s) => s.overlay === "saved");
  const close = useUi((s) => s.closeOverlay);
  const openOverlay = useUi((s) => s.openOverlay);
  const pieces = usePieces((s) => s.pieces);
  const n = pieces.length;
  const noun = n === 1 ? "piece" : "pieces";

  if (n === 0) {
    return (
      <Panel open={open} onClose={close} title="Saved pieces" inset={28} footer={<PopularPieces />}>
        <SavedEmpty onBrowse={close} />
      </Panel>
    );
  }

  return (
    <Panel
      open={open}
      onClose={close}
      title="Saved pieces"
      inset={28}
      footer={
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <p className="type-body text-heading">
              {n} {noun}
            </p>
            <p className="type-caption text-muted">Made to order · No payment now</p>
          </div>
          <Button fullWidth onClick={() => openOverlay("enquiry")}>
            {n === 1 ? "Enquire about this piece" : `Enquire about all ${n} pieces`}
          </Button>
          <Button variant="outline" fullWidth onClick={close}>
            Continue browsing
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6 px-7 py-2">
        <ul>
          {pieces.map((p, i) => (
            <EnquiryItem key={p.id} piece={p} last={i === n - 1} />
          ))}
        </ul>
        <p className="rounded-card-sm bg-surface-alt p-4 type-caption text-body">
          Saved pieces stay here until you send an enquiry. Send them all together, so we can plan
          sizes and finishes as one set.
        </p>
      </div>
    </Panel>
  );
}

export function SavedEmpty({ onBrowse }: { onBrowse?: () => void }) {
  const wa = useGeneralWhatsAppLink();
  return (
    <div className="flex flex-col items-center gap-6 px-6 py-16 text-center md:px-12">
      <span className="inline-flex size-24 items-center justify-center rounded-full bg-surface-alt text-heading">
        <BagIcon size={36} />
      </span>
      <h3 className="type-d-h3 text-heading">Nothing saved yet</h3>
      <p className="max-w-[380px] type-body text-muted">
        Tap “+” on any piece to save it here. When you’re ready, send them all to us in one enquiry.
      </p>
      <div className="flex flex-col items-center gap-4">
        <ButtonLink href="/collections" onClick={onBrowse}>
          Browse collections
        </ButtonLink>
        <p className="flex flex-wrap justify-center gap-1.5 type-caption">
          <span className="text-muted">Not sure where to start?</span>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline underline-offset-2"
          >
            Chat on WhatsApp
          </a>
        </p>
      </div>
    </div>
  );
}

const POPULAR_SHORT: Record<string, string> = {
  "arlo-three-seater-sofa": "Arlo sofa",
  "mira-oval-dining-table": "Mira table",
  "oro-lounge-armchair": "Oro armchair",
};

function PopularPieces() {
  const { products } = useSiteData();
  const close = useUi((s) => s.closeOverlay);
  const picks = Object.keys(POPULAR_SHORT)
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p);
  if (picks.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      <p className="type-label text-accent">Popular pieces</p>
      <ul className="grid grid-cols-3 gap-3">
        {picks.map((p) => {
          const image = p.gallery[0];
          return (
            <li key={p.slug} className="zw-card relative flex flex-col gap-2">
              <Photo
                src={image?.src}
                alt={image?.alt ?? ""}
                sizes="160px"
                frameClassName="zw-card-media aspect-[160/110] rounded-[10px]"
                className="object-cover"
              />
              <AddButton
                piece={{
                  id: p.id,
                  slug: p.slug,
                  name: p.name,
                  image: image ? { src: image.src, alt: image.alt } : undefined,
                }}
                size={32}
                className="absolute top-2 right-2 z-10"
              />
              <Link
                href={`/collections/${p.slug}`}
                onClick={close}
                className="type-body-sm text-heading after:absolute after:inset-0"
              >
                <span className="zw-card-title">{POPULAR_SHORT[p.slug]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
