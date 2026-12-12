import Image from "next/image";
import { Reveal, RevealText } from "@/components/motion";
import { statementPills } from "@/lib/content/home";

function Pill({ src }: { src: string }) {
  return (
    <span className="relative inline-block h-[0.95em] w-[1.9em] translate-y-[0.1em] overflow-hidden rounded-pill bg-surface-media align-baseline">
      <Image src={src} alt="" fill sizes="128px" className="object-cover" />
    </span>
  );
}

/**
 * 03 Statement (Figma 236:4330). Script eyebrow, then a centred H2 with three
 * photo pills set into the sentence (128×64 at 56px type). On mobile the pills
 * sit in a row above the sentence (415:864).
 */
export function Statement() {
  const [a, b, c] = statementPills;
  return (
    <section className="bg-surface-alt px-5 py-14 md:px-12 lg:px-[220px] lg:py-[100px]">
      <div className="mx-auto flex max-w-[1000px] flex-col items-center gap-5 text-center lg:gap-6">
        <Reveal>
          <p className="type-script text-accent">Custom-made furniture</p>
        </Reveal>
        <div aria-hidden="true" className="flex gap-2 text-[40px] md:hidden">
          {statementPills.map((p) => (
            <Pill key={p.src} src={p.src} />
          ))}
        </div>
        <RevealText className="type-h2 text-heading">
          We design furniture{" "}
          <span className="hidden md:inline">
            <Pill src={a!.src} />{" "}
          </span>
          you can tailor in size,{" "}
          <span className="hidden md:inline">
            <Pill src={b!.src} />{" "}
          </span>
          fabric and finish, so it belongs in your home,{" "}
          <span className="hidden md:inline">
            <Pill src={c!.src} />{" "}
          </span>
          not a showroom.
        </RevealText>
      </div>
    </section>
  );
}
