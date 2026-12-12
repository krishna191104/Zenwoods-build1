import type { Metadata } from "next";
import { NotFoundView } from "@/components/sections/notfound/NotFoundView";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** notFound() inside the site (a missing post or product): the shell is already there. */
export default function SiteNotFound() {
  return <NotFoundView />;
}
