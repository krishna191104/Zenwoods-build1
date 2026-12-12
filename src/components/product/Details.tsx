import { Reveal, RevealImage, RevealText } from "@/components/motion";
import { Photo } from "@/components/ui/Photo";
import type { Product } from "@/lib/content/types";

/** 04 Details & specs (Figma 355:20578): close-up panels with captions, then spec rows. */
export function Details({ product }: { product: Product }) {
  const { detailPanels: panels, specs } = product;
  if (!panels.length && !specs.length) return null;
  const half = Math.ceil(specs.length / 2);
  const cols = [specs.slice(0, half), specs.slice(half)].filter((c) => c.length);

  return (
    <section
      aria-labelledby="details-title"
      className="bg-surface-alt py-14 lg:bg-surface-page lg:pt-[120px] lg:pb-[120px]"
    >
      <div className="flex flex-col gap-2 px-4 md:px-8 lg:gap-3 lg:px-16">
        <Reveal>
          <p className="type-script text-accent">Custom-made furniture</p>
        </Reveal>
        <RevealText id="details-title" className="type-h2 text-heading">
          Made to last, made to fit
        </RevealText>
      </div>
      {panels.length ? (
        <ul className="mt-6 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 md:px-8 lg:mt-16 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-16">
          {panels.map((d, i) => (
            <li key={d.caption} className="w-[72vw] shrink-0 snap-start lg:w-auto">
              <RevealImage index={i}>
                <figure className="flex flex-col gap-2">
                  <div className="relative">
                    <Photo
                      src={d.image?.src}
                      alt={d.image?.alt ?? d.caption}
                      sizes="(min-width: 1024px) 430px, 72vw"
                      frameClassName="aspect-[429/520] rounded-card-sm lg:rounded-[16px]"
                    />
                    <figcaption className="absolute bottom-5 left-5 hidden rounded-pill bg-surface-raised px-3.5 py-2 type-caption text-heading lg:block">
                      {d.caption}
                    </figcaption>
                  </div>
                  <p aria-hidden="true" className="type-caption text-muted lg:hidden">
                    {d.caption}
                  </p>
                </figure>
              </RevealImage>
            </li>
          ))}
        </ul>
      ) : null}
      {specs.length ? (
        <Reveal className="mt-8 px-4 md:px-8 lg:mt-10 lg:px-16">
          <div className="grid gap-x-12 lg:grid-cols-2">
            {cols.map((col, i) => (
              <dl key={i}>
                {col.map((r) => (
                  <div
                    key={r.label}
                    className="flex justify-between gap-6 border-b border-line py-3 type-body-sm lg:py-1 lg:type-caption"
                  >
                    <dt className="text-muted">{r.label}</dt>
                    <dd className="text-right text-heading">{r.value}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </Reveal>
      ) : null}
    </section>
  );
}
