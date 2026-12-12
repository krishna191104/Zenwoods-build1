import { defineField, defineType } from "sanity";

const hexRule = (r: import("sanity").StringRule) =>
  r
    .regex(/^#([0-9a-fA-F]{6})$/, { name: "hex colour" })
    .error("Use a 6-digit hex colour, e.g. #DCCFB2.");

export const sizeOption = defineType({
  name: "sizeOption",
  title: "Size option",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "dimensions", type: "string", description: "e.g. 210 × 90 × 78 cm" }),
    defineField({
      name: "isCustom",
      title: "Custom size (opens the custom length input)",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "isDefault",
      title: "Selected by default",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: { select: { title: "label", subtitle: "dimensions" } },
});

export const swatchOption = defineType({
  name: "swatchOption",
  title: "Swatch option",
  type: "object",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "swatch",
      title: "Swatch colour",
      type: "string",
      validation: (r) => hexRule(r).required(),
    }),
    defineField({
      name: "isDefault",
      title: "Selected by default",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "swatch" },
  },
});

export const specRow = defineType({
  name: "specRow",
  title: "Spec row",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "value", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "value" } },
});

export const author = defineType({
  name: "author",
  title: "Author",
  type: "object",
  fields: [
    defineField({
      name: "name",
      type: "string",
      initialValue: "The Zenwoods team",
      validation: (r) => r.required(),
    }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "image", type: "imageWithAlt" }),
  ],
});

export const callout = defineType({
  name: "callout",
  title: "Callout",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string" }),
    defineField({ name: "text", type: "text", rows: 3, validation: (r) => r.required() }),
  ],
});

export const ctaBlock = defineType({
  name: "ctaBlock",
  title: "WhatsApp call to action",
  type: "object",
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "text", type: "text", rows: 2 }),
    defineField({ name: "buttonLabel", type: "string", initialValue: "Chat on WhatsApp" }),
  ],
});
