import type { Metadata } from "next";
import SiteLayout from "./(site)/layout";
import { NotFoundView } from "@/components/sections/notfound/NotFoundView";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Unknown URLs render outside the (site) group, so wrap the 404 in the site shell. */
export default function NotFound() {
  return (
    <SiteLayout params={Promise.resolve({})}>
      <NotFoundView />
    </SiteLayout>
  );
}
