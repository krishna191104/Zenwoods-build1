import { defineField, defineType } from "sanity";

/** SEO object on every page-like document. Falls back to siteSettings.defaultSeo. */
export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Shown in search results and browser tabs. About 50–60 characters.",
      validation: (r) => r.max(70).warning("Keep titles under 60–70 characters."),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (r) => r.max(170).warning("Keep descriptions under 155–160 characters."),
    }),
    defineField({
      name: "ogImage",
      title: "Share image (Open Graph)",
      type: "imageWithAlt",
      description: "1200 × 630 JPG, under 300 KB.",
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
