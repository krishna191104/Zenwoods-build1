import { ProcessStack } from "@/components/cards/ProcessCard";
import { Reveal, RevealText } from "@/components/motion";
import { processSteps } from "@/lib/content/home";

/** 06 Process (Figma 236:4370): intro, then the stick-and-stack cards. */
export function Process() {
  return (
    <section
      aria-labelledby="process-title"
      className="bg-surface-page px-4 py-14 md:px-8 lg:px-16 lg:py-[120px]"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="flex flex-col gap-3 lg:gap-4">
          <Reveal>
            <p className="type-script text-accent">How customisation works</p>
          </Reveal>
          <RevealText id="process-title" className="max-w-[696px] type-h2 text-heading">
            Custom furniture in four simple steps
          </RevealText>
        </div>
        <Reveal index={1} className="max-w-[336px]">
          <p className="type-body-sm text-muted lg:type-body">
            Tell us what you need on WhatsApp. We help you choose a design, adapt it to your room
            and share a drawing before we make it.
          </p>
        </Reveal>
      </div>
      <ProcessStack steps={processSteps} className="mt-8 lg:mt-16" />
    </section>
  );
}
