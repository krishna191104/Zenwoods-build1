import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "name" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "shortLabel", title: "Short label (mobile tabs)", type: "string" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({
      name: "image",
      title: "Card image (arch)",
      type: "imageWithAlt",
      validation: (r) => r.required(),
    }),
    defineField({ name: "order", type: "number" }),
    defineField({ name: "seo", type: "seo" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", media: "image" } },
});
