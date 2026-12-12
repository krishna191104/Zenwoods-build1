"use client";

import Script from "next/script";
import { useEffect } from "react";
import { useConsent } from "@/hooks/useConsent";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * GA4, loaded only after the visitor accepts Analytics (board 06).
 * If they later turn Analytics off, tracking is disabled for the rest of the
 * visit and the _ga cookies are removed.
 */
export function Analytics() {
  const { analytics } = useConsent();

  useEffect(() => {
    if (!GA_ID) return;
    const w = window as unknown as Record<string, unknown>;
    w[`ga-disable-${GA_ID}`] = !analytics;
    if (!analytics) {
      for (const c of document.cookie.split("; ")) {
        const name = c.split("=")[0];
        if (name?.startsWith("_ga")) {
          document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${location.hostname.replace(/^www\./, "")}`;
          document.cookie = `${name}=; Max-Age=0; Path=/`;
        }
      }
    }
  }, [analytics]);

  if (!GA_ID || !analytics) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
