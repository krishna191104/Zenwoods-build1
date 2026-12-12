/**
 * Cookie consent (board 06). The choice is stored for 12 months in a
 * first-party cookie. Before a choice, Essential and Preferences run;
 * Analytics (GA4) waits for "Accept all" or an explicit opt-in.
 */
export type Consent = {
  /** false until the visitor makes a choice. */
  decided: boolean;
  essential: true;
  preferences: boolean;
  analytics: boolean;
  /** ISO date the choice was made. */
  decidedAt?: string;
};

export const CONSENT_COOKIE = "zw_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 12 months, in seconds
export const CONSENT_EVENT = "zw:consent";

export const DEFAULT_CONSENT: Consent = {
  decided: false,
  essential: true,
  preferences: true,
  analytics: false,
};

export function parseConsent(raw: string | undefined | null): Consent {
  if (!raw) return DEFAULT_CONSENT;
  try {
    const v = JSON.parse(decodeURIComponent(raw)) as Partial<Consent>;
    return {
      decided: true,
      essential: true,
      preferences: v.preferences !== false,
      analytics: v.analytics === true,
      decidedAt: v.decidedAt,
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

export function readConsent(): Consent {
  if (typeof document === "undefined") return DEFAULT_CONSENT;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  return parseConsent(match?.[1]);
}

export function writeConsent(choice: { preferences: boolean; analytics: boolean }): Consent {
  const value: Consent = {
    decided: true,
    essential: true,
    ...choice,
    decidedAt: new Date().toISOString(),
  };
  const payload = encodeURIComponent(
    JSON.stringify({
      preferences: value.preferences,
      analytics: value.analytics,
      decidedAt: value.decidedAt,
    }),
  );
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${payload}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
  return value;
}
