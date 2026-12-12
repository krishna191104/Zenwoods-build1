import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "siteName",
      type: "string",
      initialValue: "Zenwoods",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      description:
        "International format, e.g. +91 86107 69277. Used for every wa.me link. Falls back to NEXT_PUBLIC_WHATSAPP_NUMBER.",
      validation: (r) =>
        r
          .required()
          .custom((v) =>
            (v ?? "").replace(/\D/g, "").length >= 11
              ? true
              : "Include the country code, e.g. +91.",
          ),
    }),
    defineField({ name: "email", type: "string", validation: (r) => r.required().email() }),
    defineField({
      name: "serviceArea",
      title: "Service area line",
      type: "string",
      initialValue: "Serving homes across Chennai",
    }),
    defineField({ name: "tagline", type: "string" }),
    defineField({
      name: "socials",
      type: "array",
      of: [
        {
          type: "object",
          name: "social",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: { list: ["Instagram", "Pinterest", "Facebook", "YouTube", "LinkedIn"] },
            }),
            defineField({ name: "url", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        },
      ],
    }),
    defineField({ name: "footerStatement", type: "string" }),
    defineField({ name: "copyright", type: "string" }),
    defineField({
      name: "trustBand",
      title: "Trust band phrases",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "defaultSeo",
      title: "Default SEO",
      type: "seo",
      validation: (r) => r.required(),
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
