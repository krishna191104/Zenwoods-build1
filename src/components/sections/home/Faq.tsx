import { Reveal, RevealText } from "@/components/motion";
import { FaqItem } from "@/components/ui/FaqItem";
import type { Faq as FaqType } from "@/lib/content";

/** 08 FAQ (Figma 266:1526). Olive band; intro left, questions right; first open. */
export function Faq({ faqs }: { faqs: FaqType[] }) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      data-bg="dark"
      className="scroll-mt-24 bg-surface-accent px-4 py-14 text-inverse md:px-8 lg:flex lg:justify-between lg:gap-12 lg:px-16 lg:py-[120px]"
    >
      <div className="flex max-w-[520px] flex-col gap-4">
        <RevealText id="faq-title" className="type-h2">
          Frequently asked questions
        </RevealText>
        <Reveal index={1}>
          <p className="type-body-sm lg:type-body">
            Clear answers about customising your furniture, delivery across Chennai and how to start
            your enquiry.
          </p>
        </Reveal>
      </div>
      <div className="mt-6 w-full lg:mt-0 lg:max-w-[696px]">
        {faqs.map((f, i) => (
          <Reveal key={f.id} index={i}>
            <FaqItem question={f.question}>{f.answer}</FaqItem>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
