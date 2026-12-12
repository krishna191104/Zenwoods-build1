import { defineField, defineType } from "sanity";

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({
      name: "scope",
      title: "Where it appears",
      type: "string",
      options: {
        list: [
          { title: "General (Home, Collections, Product)", value: "general" },
          { title: "Blog post", value: "post" },
        ],
      },
      initialValue: "general",
    }),
    defineField({ name: "order", type: "number" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "question", subtitle: "scope" } },
});
