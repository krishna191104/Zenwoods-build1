"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { useUi } from "@/lib/store/ui";
import { legalNav, primaryNav } from "./nav";
import { useSiteData } from "./SiteData";
import { ChatOnWhatsApp } from "./WhatsAppLink";
import { Wordmark } from "./Wordmark";

const footerNav = primaryNav.filter((i) => i.href !== "/");

/**
 * Footer / Desktop (271:1391) and Footer / Mobile (414:950). surface-inverse.
 * Marked data-bg="dark" so the WhatsApp FAB switches to its ivory variant.
 * Adds the "Cookie settings" link the consent rules ask for (board 06), which
 * neither footer design shows; it sits next to Cookie Policy.
 */
export function Footer() {
  const { settings, wordmarkPhotos } = useSiteData();
  const openOverlay = useUi((s) => s.openOverlay);

  const legal = (
    <>
      {legalNav.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="underline-offset-4 hover:underline">
            {l.label}
          </Link>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => openOverlay("cookie-preferences")}
          className="underline-offset-4 hover:underline"
        >
          Cookie settings
        </button>
      </li>
    </>
  );

  return (
    <footer data-bg="dark" className="bg-surface-inverse text-inverse">
      {/* Mobile + tablet */}
      <div className="flex flex-col gap-8 px-5 pt-12 pb-7 md:px-8 lg:hidden">
        <p className="type-m-h2 md:type-h2">{settings.footerStatement}</p>
        <ChatOnWhatsApp variant="inverse" fullWidth className="md:w-auto md:self-start" />
        <nav aria-label="Footer">
          <ul>
            {footerNav.map((item, i) => (
              <li
                key={item.href}
                className={i < footerNav.length - 1 ? "border-b border-line-inverse" : ""}
              >
                <Link
                  href={item.href}
                  className="flex items-center justify-between py-3.5 type-body"
                >
                  {item.label}
                  <Icon name="arrow-right" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p
          aria-hidden="true"
          className="text-center font-serif text-[52px] leading-none md:text-[96px]"
        >
          ZENWOODS
        </p>
        <div className="flex flex-col gap-4">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 type-caption">{legal}</ul>
          <p className="type-caption">
            {settings.serviceArea}
            <br />
            {settings.copyright}
          </p>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden flex-col items-center gap-9 overflow-clip px-16 pt-[88px] pb-9 lg:flex">
        <div className="flex w-full items-end justify-between gap-8">
          <p className="type-d-title">{settings.footerStatement}</p>
          <nav aria-label="Footer" className="flex items-center gap-8">
            <ul className="flex items-center gap-8 type-nav">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ChatOnWhatsApp variant="inverse" />
          </nav>
        </div>
        <hr className="w-full border-0 border-t border-line-inverse" />
        <Wordmark photos={wordmarkPhotos} />
        <hr className="w-full border-0 border-t border-line-inverse" />
        <div className="flex w-full items-center justify-between type-caption">
          <ul className="flex items-center gap-6">
            {legal}
            <li>{settings.serviceArea}</li>
          </ul>
          <p>{settings.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
