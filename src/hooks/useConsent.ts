"use client";

import { useSyncExternalStore } from "react";
import {
  CONSENT_COOKIE,
  CONSENT_EVENT,
  DEFAULT_CONSENT,
  parseConsent,
  type Consent,
} from "@/lib/consent";

let lastRaw: string | undefined;
let lastValue: Consent = DEFAULT_CONSENT;

function snapshot(): Consent {
  const raw = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))?.[1];
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastValue = parseConsent(raw);
  }
  return lastValue;
}

function subscribe(cb: () => void) {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
}

/** The visitor's cookie choice. On the server (and before hydration): undecided. */
export function useConsent(): Consent {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_CONSENT);
}
