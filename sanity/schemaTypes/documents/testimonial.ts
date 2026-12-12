import { defineField, defineType } from "sanity";

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({ name: "quote", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "location", type: "string", description: "e.g. Anna Nagar, Chennai" }),
    defineField({
      name: "pieceLabel",
      title: "Piece label",
      type: "string",
      description: "e.g. Arlo sofa, custom length",
    }),
    defineField({ name: "product", type: "reference", to: [{ type: "product" }] }),
    defineField({ name: "rating", type: "number", validation: (r) => r.min(1).max(5).integer() }),
    defineField({ name: "image", title: "Home photo", type: "imageWithAlt" }),
    defineField({ name: "avatar", type: "imageWithAlt" }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "name", subtitle: "location", media: "image" } },
});
