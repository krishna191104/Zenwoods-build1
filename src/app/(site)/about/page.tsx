import type { Metadata } from "next";
import { Reveal, RevealImage, RevealText } from "@/components/motion";
import { Cta } from "@/components/sections/home/Cta";
import { Testimonials } from "@/components/sections/home/Testimonials";
import { Photo } from "@/components/ui/Photo";
import { getTestimonials } from "@/lib/content";
import { aboutCover, aboutSteps, aboutStory } from "@/lib/content/about";

export const metadata: Metadata = {
  title: "About us: over 25 years of craftsmanship",
  description:
    "Zenwoods has made furniture in Chennai for over 25 years. Every piece is made to order in our workshop, in the size, fabric and finish you choose.",
  alternates: { canonical: "/about" },
};

/** About (Figma 355:21279 desktop, 425:863 mobile). */
export default async function AboutPage() {
  const testimonials = await getTestimonials();
  return (
    <>
      {/* Cover */}
      <section
        aria-labelledby="about-title"
        className="px-4 pt-6 pb-12 md:px-8 lg:px-8 lg:pt-12 lg:pb-[72px]"
      >
        <div className="flex flex-col gap-3 lg:items-center lg:text-center">
          <p className="type-label text-accent lg:hidden">Over 25 years of craftsmanship</p>
          <p className="hidden type-script text-accent lg:block">Over 25 years of craftsmanship</p>
          <RevealText
            as="h1"
            id="about-title"
            priority
            lines={["Rooted in craftsmanship.", "Made for your home"]}
            className="max-w-[1000px] type-display text-heading"
          >
            Rooted in craftsmanship. Made for your home
          </RevealText>
        </div>
        <figure className="relative mt-8 lg:mt-12">
          <Photo
            src={aboutCover.src}
            alt={aboutCover.alt}
            priority
            sizes="(min-width: 1024px) 1376px, 100vw"
            frameClassName="aspect-[358/420] w-full rounded-card md:aspect-[16/9] lg:aspect-[1376/600]"
          />
          <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 rounded-b-card bg-linear-to-t from-[rgb(0_0_0/0.45)] to-transparent px-4 pt-16 pb-4 type-caption text-inverse lg:px-6 lg:pb-5">
            <span className="max-w-[260px] md:max-w-none">
              Our workshop, where every Zenwoods piece is made.
            </span>
            <span>Chennai</span>
          </figcaption>
        </figure>
      </section>

      {/* How we work */}
      <section
        aria-labelledby="hands-title"
        className="bg-surface-page px-4 py-14 md:px-8 lg:bg-surface-alt lg:px-16 lg:py-[120px]"
      >
        <div className="flex flex-col gap-3 lg:mx-auto lg:max-w-[760px] lg:items-center lg:text-center">
          <p className="type-script text-accent lg:hidden">Behind every piece</p>
          <p className="hidden type-label text-accent lg:block">Behind every piece</p>
          <RevealText id="hands-title" className="type-h2 text-heading">
            From our hands to your home
          </RevealText>
          <Reveal index={1}>
            <p className="type-body-sm text-muted lg:mt-2 lg:type-body">
              Every home is different, and we believe your furniture should reflect that. From
              choosing a design to the finishing touches, we make personalisation a part of the
              journey.
            </p>
          </Reveal>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
          {aboutSteps.map((s, i) => (
            <li key={s.title}>
              <Reveal index={i} className="h-full">
                <div className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface-raised p-3 pb-6">
                  <div>
                    <Photo
                      src={s.image.src}
                      alt={s.image.alt}
                      sizes="(min-width: 1024px) 310px, (min-width: 768px) 50vw, 100vw"
                      frameClassName="aspect-[4/3] w-full rounded-card-sm lg:aspect-[286/260]"
                    />
                  </div>
                  <div className="flex flex-col gap-2 px-2 pt-2">
                    <p className="type-script text-accent">Step {String(i + 1).padStart(2, "0")}</p>
                    <h3 className="type-h3 text-heading">{s.title}</h3>
                    <p className="type-body-sm text-muted">{s.body}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Customer story */}
      <section aria-labelledby="story-title" className="px-4 py-14 md:px-8 lg:px-16 lg:py-[120px]">
        <div className="flex flex-col gap-3 lg:items-center lg:text-center">
          <p className="type-label text-accent">Stories from our customers</p>
          <RevealText id="story-title" className="max-w-[720px] type-h2 text-heading">
            Furniture that becomes part of your story
          </RevealText>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:mt-14">
          {[aboutStory.then, aboutStory.now].map((p, i) => (
            <figure key={p.caption} className="flex flex-col gap-3">
              <RevealImage variant="clip" index={i}>
                <Photo
                  src={p.image.src}
                  alt={p.image.alt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  frameClassName="aspect-[4/3] w-full rounded-card lg:aspect-[640/460]"
                />
              </RevealImage>
              <figcaption className="type-caption text-muted">{p.caption}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 flex max-w-[720px] flex-col gap-4 type-body-sm text-body lg:mx-auto lg:mt-12 lg:text-center lg:type-body">
          {aboutStory.paragraphs.map((t, i) => (
            <Reveal key={t} index={i}>
              <p>{t}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Testimonials items={testimonials} />
      <Cta />
    </>
  );
}
