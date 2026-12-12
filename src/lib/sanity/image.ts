import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { dataset, projectId } from "../../../sanity/env";

const builder = createImageUrlBuilder({ projectId: projectId || "replace-me", dataset });

/** Sanity CDN URL for an image; next/image then picks sizes and formats. */
export function urlForImage(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}
