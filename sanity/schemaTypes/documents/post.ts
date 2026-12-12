import { defineArrayMember, defineField, defineType } from "sanity";

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  groups: [
    { name: "main", title: "Main", default: true },
    { name: "extras", title: "Takeaways & FAQs" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "main", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "main",
      options: { source: "title" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      group: "main",
      options: { list: ["Guides", "Materials & care", "Homes & stories", "Inside the workshop"] },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "excerpt",
      type: "text",
      rows: 3,
      group: "main",
      validation: (r) => r.required().max(220),
    }),
    defineField({
      name: "hero",
      title: "Hero image",
      type: "imageWithAlt",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "readTime",
      title: "Read time",
      type: "string",
      group: "main",
      description: "e.g. 5 min read",
    }),
    defineField({ name: "featured", type: "boolean", group: "main", initialValue: false }),
    defineField({ name: "body", type: "portableText", group: "main" }),
    defineField({
      name: "keyTakeaways",
      title: "Key takeaways",
      type: "array",
      group: "extras",
      of: [{ type: "string" }],
      validation: (r) => r.max(5),
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      group: "extras",
      of: [defineArrayMember({ type: "reference", to: [{ type: "faq" }] })],
    }),
    defineField({
      name: "piecesMentioned",
      title: "Pieces mentioned",
      type: "array",
      group: "extras",
      of: [defineArrayMember({ type: "reference", to: [{ type: "product" }] })],
    }),
    defineField({ name: "author", type: "author", group: "main" }),
    defineField({
      name: "publishedAt",
      title: "Published",
      type: "date",
      group: "main",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "updatedAt",
      title: "Updated",
      type: "date",
      group: "main",
      validation: (r) =>
        r.custom((updated, ctx) => {
          const published = (ctx.document as { publishedAt?: string } | undefined)?.publishedAt;
          return updated && published && updated < published
            ? "Updated date is before the published date."
            : true;
        }),
    }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [
    { title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: { select: { title: "title", subtitle: "category", media: "hero" } },
});
