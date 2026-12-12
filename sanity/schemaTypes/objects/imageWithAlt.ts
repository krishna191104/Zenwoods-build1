import { defineField, defineType } from "sanity";

/** Image with required alt text. Used for every image in the schema. */
export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description:
        "Describe the photo plainly for people using screen readers, e.g. “Three-seater sofa with oatmeal linen cushions on a walnut frame”.",
      validation: (r) => r.required().min(5).error("Alt text is required on every image."),
    }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
  ],
  validation: (r) =>
    r.custom((value: { asset?: unknown; alt?: string } | undefined) => {
      if (value?.asset && !value.alt) return "Alt text is required.";
      return true;
    }),
});
