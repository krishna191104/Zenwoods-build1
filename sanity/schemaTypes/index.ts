import type { SchemaTypeDefinition } from "sanity";
import { category } from "./documents/category";
import { faq } from "./documents/faq";
import { legalPage } from "./documents/legalPage";
import { post } from "./documents/post";
import { product } from "./documents/product";
import { siteSettings } from "./documents/siteSettings";
import { testimonial } from "./documents/testimonial";
import { imageWithAlt } from "./objects/imageWithAlt";
import { author, callout, ctaBlock, sizeOption, specRow, swatchOption } from "./objects/options";
import { portableText } from "./objects/portableText";
import { seo } from "./objects/seo";

export const schemaTypes: SchemaTypeDefinition[] = [
  // documents
  siteSettings,
  category,
  product,
  post,
  faq,
  testimonial,
  legalPage,
  // objects
  imageWithAlt,
  seo,
  sizeOption,
  swatchOption,
  specRow,
  author,
  callout,
  ctaBlock,
  portableText,
];

/** Documents that exist once (edited from a fixed Studio entry). */
export const singletonTypes = new Set(["siteSettings"]);
