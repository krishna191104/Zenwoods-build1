"use client";

import { MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import { Analytics } from "@/components/consent/Analytics";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { Toaster } from "@/components/ui/Toaster";
import { rehydratePieces } from "@/lib/store/pieces";
import { useUi } from "@/lib/store/ui";
import { usePathname } from "next/navigation";
import { SiteDataProvider, type SiteData } from "./SiteData";
import { WhatsAppFab } from "./WhatsAppFab";

// Closed until someone opens them, so they load after the page is idle instead
// of competing with the first render (or straight away if opened before that).
const MenuDrawer = dynamic(() => import("./MenuDrawer").then((m) => m.MenuDrawer));
const EnquiryPanel = dynamic(() =>
  import("@/components/enquiry/EnquiryPanel").then((m) => m.EnquiryPanel),
);
const SavedPanel = dynamic(() =>
  import("@/components/enquiry/SavedPanel").then((m) => m.SavedPanel),
);

function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const done = () => setIdle(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(done, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(done, 1500);
    return () => clearTimeout(id);
  }, []);
  return idle;
}

/**
 * Client-side shell: providers plus everything that floats over the page
 * (menu, panels, cookie bar, FAB, toasts). Header and Footer are rendered by
 * the (site) layout around the page.
 */
export function ClientShell({ data, children }: { data: SiteData; children: ReactNode }) {
  const pathname = usePathname();
  const closeOverlay = useUi((s) => s.closeOverlay);
  const overlay = useUi((s) => s.overlay);
  const idle = useIdle();
  const loadPanels = idle || overlay !== null;

  // Saved pieces load from localStorage after mount (no hydration mismatch).
  useEffect(() => {
    void rehydratePieces();
  }, []);

  // Close the menu and panels when the route changes.
  useEffect(() => {
    closeOverlay();
  }, [pathname, closeOverlay]);

  return (
    <SiteDataProvider value={data}>
      <MotionConfig reducedMotion="user">
        <SmoothScrollProvider>
          {children}
          {loadPanels ? (
            <>
              <MenuDrawer />
              <EnquiryPanel />
              <SavedPanel />
            </>
          ) : null}
          <WhatsAppFab />
          <CookieConsent />
          <Toaster />
          <Analytics />
        </SmoothScrollProvider>
      </MotionConfig>
    </SiteDataProvider>
  );
}
