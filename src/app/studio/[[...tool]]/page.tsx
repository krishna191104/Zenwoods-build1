/**
 * Sanity Studio, embedded at /studio. Statically rendered; the Studio is a
 * client app that talks to the Sanity API directly.
 */
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
