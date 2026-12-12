import { ChatOnWhatsApp } from "@/components/layout/WhatsAppLink";
import { Reveal, RevealImage, RevealText } from "@/components/motion";
import { Photo } from "@/components/ui/Photo";
import { ctaPhoto } from "@/lib/content/home";

/**
 * 09 CTA (Figma 236:4428). Checkerboard of 40×80 media-colour blocks, an arched
 * photo and the copy panel. Mobile: photo above, panel below.
 */
export function Cta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative bg-surface-alt px-4 py-10 md:px-8 lg:flex lg:min-h-[640px] lg:items-center lg:justify-between lg:px-24 lg:py-[60px]"
      style={{
        backgroundImage:
          "conic-gradient(var(--surface-media) 25%, transparent 0 50%, var(--surface-media) 0 75%, transparent 0)",
        backgroundSize: "80px 160px",
      }}
    >
      <RevealImage variant="clip" className="mx-auto w-full max-w-[500px] lg:mx-0">
        <Photo
          src={ctaPhoto.src}
          alt={ctaPhoto.alt}
          sizes="(min-width: 1024px) 500px, 100vw"
          frameClassName="aspect-[500/520] w-full [border-top-left-radius:50%_48%] [border-top-right-radius:50%_48%]"
        />
      </RevealImage>
      <div className="mx-auto mt-0 flex w-full max-w-[560px] flex-col items-start gap-6 bg-surface-page p-6 md:p-10 lg:mx-0 lg:p-14">
        <div className="flex flex-col gap-4">
          <Reveal>
            <p className="type-script text-accent">Have a piece in mind?</p>
          </Reveal>
          <RevealText id="cta-title" className="type-h2 text-heading">
            Let&rsquo;s make it fit your home
          </RevealText>
        </div>
        <Reveal index={1}>
          <p className="type-body-sm text-body lg:type-body">
            Send a photo of your space and the furniture you have in mind. We will reply on WhatsApp
            with size, fabric and finish options.
          </p>
        </Reveal>
        <Reveal index={2} className="w-full md:w-auto">
          <ChatOnWhatsApp className="w-full md:w-auto" />
        </Reveal>
      </div>
    </section>
  );
}
