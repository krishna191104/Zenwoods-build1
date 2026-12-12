"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/overlay/BottomSheet";
import { Modal } from "@/components/overlay/Modal";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { useConsent } from "@/hooks/useConsent";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMounted } from "@/hooks/useMounted";
import { writeConsent } from "@/lib/consent";
import { forgetStoredPieces, usePieces } from "@/lib/store/pieces";
import { useUi } from "@/lib/store/ui";
import { cn } from "@/lib/cn";

/** Tablet gets the desktop modal: 560px fits comfortably from 768. */
const MODAL_QUERY = "(min-width: 768px)";

/**
 * Cookie consent (board 06, Figma 430:870 / 430:880 / 430:889 / 430:922).
 * Bar: fixed to the bottom on the first visit, slides up 240ms after first
 * paint, never blocks the page; hides behind any open sheet or menu.
 * Preferences: centred modal from 768px, bottom sheet below.
 * The choice is stored for 12 months; the footer "Cookie settings" link
 * reopens the preferences.
 */
export function CookieConsent() {
  const consent = useConsent();
  const mounted = useMounted();
  const overlay = useUi((s) => s.overlay);
  const openOverlay = useUi((s) => s.openOverlay);
  const closeOverlay = useUi((s) => s.closeOverlay);
  const setBarVisible = useUi((s) => s.setCookieBarVisible);
  const barRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  const barActive = mounted && !consent.decided;
  const barVisible = barActive && overlay === null;

  // Slide up after the first paint.
  useEffect(() => {
    if (!barActive) return;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(raf);
  }, [barActive]);

  // Publish the bar's height so the FAB can sit 16px above it.
  useLayoutEffect(() => {
    const root = document.documentElement;
    setBarVisible(barVisible && shown);
    const el = barRef.current;
    if (!el || !barVisible || !shown) {
      root.style.removeProperty("--cookie-bar-h");
      return;
    }
    const ro = new ResizeObserver(() =>
      root.style.setProperty("--cookie-bar-h", `${el.offsetHeight}px`),
    );
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--cookie-bar-h");
    };
  }, [barVisible, shown, setBarVisible]);

  // Keep stored saved pieces in step with the Preferences choice.
  useEffect(() => {
    if (!consent.decided) return;
    if (!consent.preferences) forgetStoredPieces();
    else usePieces.setState((s) => ({ pieces: [...s.pieces] })); // write the current list
  }, [consent.decided, consent.preferences]);

  const decide = (choice: { preferences: boolean; analytics: boolean }) => {
    writeConsent(choice);
    if (overlay === "cookie-preferences") closeOverlay();
  };

  return (
    <>
      {barActive ? (
        <div
          ref={barRef}
          role="region"
          aria-label="Cookie consent"
          className={cn(
            "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-raised",
            "transition-[transform,opacity] duration-base ease-out motion-reduce:transition-opacity",
            barVisible && shown
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-full opacity-0 motion-reduce:translate-y-0",
          )}
          inert={!barVisible || undefined}
        >
          <CookieBar
            onAccept={() => decide({ preferences: true, analytics: true })}
            onDecline={() => decide({ preferences: true, analytics: false })}
            onManage={() => openOverlay("cookie-preferences")}
          />
        </div>
      ) : null}
      <CookiePreferences
        open={overlay === "cookie-preferences"}
        onClose={closeOverlay}
        onSave={decide}
      />
    </>
  );
}

export function CookieBar({
  onAccept,
  onDecline,
  onManage,
}: {
  onAccept: () => void;
  onDecline: () => void;
  onManage: () => void;
}) {
  const policy = (
    <Link href="/cookie-policy" className="text-accent underline underline-offset-2">
      Cookie Policy
    </Link>
  );
  const manage = (
    <button
      type="button"
      onClick={onManage}
      className="min-h-11 type-label text-heading underline underline-offset-4"
    >
      Manage preferences
    </button>
  );
  return (
    <>
      {/* Mobile */}
      <div className="flex flex-col gap-6 px-5 pt-4 pb-5 md:hidden">
        <div className="flex flex-col gap-3">
          <p className="type-m-title text-heading">We use a few cookies</p>
          <p className="type-caption text-body">
            Essential cookies keep the site working. With your OK, we also use analytics. Read our{" "}
            {policy}.
          </p>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="flex w-full gap-2.5">
            <Button variant="outline" onClick={onDecline} className="flex-1">
              Decline
            </Button>
            <Button onClick={onAccept} className="flex-1">
              Accept all
            </Button>
          </div>
          {manage}
        </div>
      </div>
      {/* Tablet + desktop */}
      <div className="hidden items-center gap-12 px-8 py-5 md:flex lg:px-16">
        <div className="flex flex-1 flex-col gap-1">
          <p className="type-title text-heading">We use a few cookies</p>
          <p className="type-body-sm text-body">
            Essential cookies keep the site working and remember your saved pieces. With your OK, we
            also use analytics to see which pages help. Read our {policy}.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {manage}
          <Button variant="outline" onClick={onDecline}>
            Decline
          </Button>
          <Button onClick={onAccept}>Accept all</Button>
        </div>
      </div>
    </>
  );
}

function CookiePreferences({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (c: { preferences: boolean; analytics: boolean }) => void;
}) {
  const consent = useConsent();
  const modal = useMediaQuery(MODAL_QUERY);
  const [draft, setDraft] = useState({
    preferences: consent.preferences,
    analytics: consent.analytics,
  });
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    // Reset the draft to the stored choice each time the panel opens.
    setWasOpen(open);
    if (open) setDraft({ preferences: consent.preferences, analytics: consent.analytics });
  }

  const footer = (
    <div className="flex gap-2.5 md:gap-3">
      <Button
        variant="outline"
        className="flex-1"
        onClick={() => onSave({ preferences: false, analytics: false })}
      >
        Decline all
      </Button>
      <Button className="flex-1" onClick={() => onSave(draft)}>
        Save choices
      </Button>
    </div>
  );

  const body = (
    <CookieCategories
      intro={
        modal
          ? "Choose which cookies we can use. You can change this any time from “Cookie settings” in the footer."
          : "Choose which cookies we can use. Change this any time from “Cookie settings” in the footer."
      }
      value={draft}
      onChange={setDraft}
    />
  );

  return modal ? (
    <Modal open={open} onClose={onClose} title="Cookie preferences" footer={footer}>
      {body}
    </Modal>
  ) : (
    <BottomSheet open={open} onClose={onClose} title="Cookie preferences" footer={footer}>
      <div className="px-5 pb-2">{body}</div>
    </BottomSheet>
  );
}

export function CookieCategories({
  intro,
  value,
  onChange,
}: {
  intro: string;
  value: { preferences: boolean; analytics: boolean };
  onChange: (v: { preferences: boolean; analytics: boolean }) => void;
}) {
  const rows = [
    {
      key: "essential",
      name: "Essential",
      badge: "Always on",
      text: "Keep the site secure and working. Always on.",
    },
    {
      key: "preferences",
      name: "Preferences",
      text: "Remember your saved pieces and your enquiry list.",
    },
    {
      key: "analytics",
      name: "Analytics",
      text: "Count visits and popular pages with Google Analytics. No personal details.",
    },
  ] as const;
  return (
    <div className="flex flex-col gap-1 md:gap-2">
      <p className="max-w-[402px] type-caption text-muted md:type-body-sm">{intro}</p>
      <ul>
        {rows.map((r, i) => (
          <li
            key={r.key}
            className={cn(
              "flex items-center gap-4 py-4",
              i < rows.length - 1 && "border-b border-line",
            )}
          >
            <div className="flex flex-1 flex-col gap-1">
              <p
                className="flex items-baseline gap-2 type-body text-heading"
                id={`cookie-${r.key}`}
              >
                {r.name}
                {"badge" in r ? <span className="type-caption text-muted">{r.badge}</span> : null}
              </p>
              <p className="type-caption text-muted">{r.text}</p>
            </div>
            {r.key === "essential" ? (
              <Toggle checked locked label="Essential cookies" />
            ) : (
              <Toggle
                checked={value[r.key]}
                onChange={(v) => onChange({ ...value, [r.key]: v })}
                label={`${r.name} cookies`}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
