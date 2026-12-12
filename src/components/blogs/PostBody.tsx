import { ChatOnWhatsApp } from "@/components/layout/WhatsAppLink";
import { RevealImage } from "@/components/motion";
import { Photo } from "@/components/ui/Photo";
import type { PostBlock } from "@/lib/content";

const scrollMargin = "scroll-mt-28 outline-none";

/** Wine call-to-action box inside an article (Figma 355:23701 "Ready to size your sofa?"). */
export function PostCta({
  heading,
  text,
  buttonLabel,
}: {
  heading: string;
  text?: string;
  buttonLabel?: string;
}) {
  return (
    <aside
      aria-label={heading}
      data-bg="dark"
      className="flex flex-col gap-5 rounded-card bg-surface-inverse p-6 text-inverse md:flex-row md:items-center md:justify-between md:gap-8 lg:p-8"
    >
      <div className="flex flex-col gap-2">
        <p className="type-h3">{heading}</p>
        {text ? <p className="max-w-[400px] type-body-sm opacity-90">{text}</p> : null}
      </div>
      <ChatOnWhatsApp variant="inverse" className="w-full shrink-0 md:w-auto">
        {buttonLabel || "Chat on WhatsApp"}
      </ChatOnWhatsApp>
    </aside>
  );
}

/** The article: lede, headings, paragraphs, lists, images, callouts and CTAs. */
export function PostBody({
  blocks,
  afterLede,
}: {
  blocks: PostBlock[];
  afterLede?: React.ReactNode;
}) {
  const firstLede = blocks.findIndex((b) => b.type === "lede");
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((b, i) => {
        const key = `${b.type}-${i}`;
        switch (b.type) {
          case "lede": {
            const first = i === firstLede;
            return (
              <div key={key} className="flex flex-col gap-8">
                <p className="type-h3 text-heading">{b.text}</p>
                {first ? afterLede : null}
              </div>
            );
          }
          case "h2":
            return (
              <h2
                key={key}
                id={b.id}
                tabIndex={-1}
                className={`mt-5 type-h3 text-heading ${scrollMargin}`}
              >
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={key}
                id={b.id}
                tabIndex={-1}
                className={`mt-2 type-title text-heading ${scrollMargin}`}
              >
                {b.text}
              </h3>
            );
          case "p":
            return (
              <p key={key} className="type-body-sm text-body lg:type-body">
                {b.text}
              </p>
            );
          case "quote":
            return (
              <blockquote
                key={key}
                className="border-l-2 border-action-primary pl-5 type-quote text-heading"
              >
                {b.text}
              </blockquote>
            );
          case "ul":
          case "ol": {
            const L = b.type;
            return (
              <L
                key={key}
                className={`flex flex-col gap-2 pl-5 type-body-sm text-body lg:type-body ${
                  L === "ul" ? "list-disc" : "list-decimal"
                } marker:text-accent`}
              >
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </L>
            );
          }
          case "image":
            return (
              <figure key={key} className="my-2 flex flex-col gap-3">
                <RevealImage>
                  <Photo
                    src={b.image?.src}
                    alt={b.image?.alt ?? ""}
                    sizes="(min-width: 1024px) 720px, 100vw"
                    frameClassName="aspect-[4/3] w-full rounded-card lg:aspect-[720/420]"
                  />
                </RevealImage>
                {b.caption ? (
                  <figcaption className="type-caption text-muted">{b.caption}</figcaption>
                ) : null}
              </figure>
            );
          case "callout":
            return (
              <aside key={key} className="rounded-card bg-surface-alt p-6">
                {b.title ? <p className="type-label text-accent">{b.title}</p> : null}
                <p className="mt-2 type-body-sm text-body">{b.text}</p>
              </aside>
            );
          case "cta":
            return (
              <div key={key} className="my-2">
                <PostCta heading={b.heading} text={b.text} buttonLabel={b.buttonLabel} />
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
