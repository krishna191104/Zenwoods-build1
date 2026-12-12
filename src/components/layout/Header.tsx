"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import { EnquiryBag } from "@/components/ui/EnquiryBag";
import { NavPill } from "@/components/ui/NavPill";
import { useHeaderScrolled } from "@/hooks/useHeaderScroll";
import { useUi } from "@/lib/store/ui";
import { cn } from "@/lib/cn";
import { isActive, primaryNav } from "./nav";
import { useSiteData } from "./SiteData";
import { ChatOnWhatsApp } from "./WhatsAppLink";

/**
 * Header / Desktop (271:1076), Header / Tablet (414:889), Header / Mobile (414:872).
 *
 *  ≥1024  social-proof chip · nav pills · bag + "Chat on WhatsApp" (no logo, as drawn)
 *  768+   circle menu + ZENWOODS wordmark (26px) · bag 46 + "Chat on WhatsApp"
 *  <768   circle menu + ZENWOODS wordmark (22px) · bag 40 (the FAB covers WhatsApp)
 *
 * Always sticky. Slides down from the top on every load (CSS, so it never waits
 * for JS; skipped under reduced motion) and draws a hairline once scrolled.
 */
export function Header() {
  const pathname = usePathname();
  const overlay = useUi((s) => s.overlay);
  const openOverlay = useUi((s) => s.openOverlay);
  const scrolled = useHeaderScrolled();
  const { avatars } = useSiteData();

  return (
    <header
      className={cn(
        "zw-header-enter sticky top-0 z-40 border-b bg-surface-page transition-[border-color] duration-base ease-out",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      {/* Mobile + tablet */}
      <div className="flex h-16 items-center justify-between px-5 md:h-[75px] md:px-8 lg:hidden">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => openOverlay("menu")}
            aria-label="Open menu"
            aria-expanded={overlay === "menu"}
            className="hit-area inline-flex size-10 items-center justify-center rounded-full border border-line-strong text-heading transition-colors duration-fast hover:bg-tint-wine"
          >
            <Icon name="menu" size={18} strokeWidth={1.5} />
          </button>
          <Logo />
        </div>
        <div className="flex items-center gap-4">
          {/* Wrappers own the display toggle so it can't clash with the components' own display. */}
          <span className="flex md:hidden">
            <EnquiryBag size={40} />
          </span>
          <span className="hidden items-center gap-4 md:flex">
            <EnquiryBag size={46} />
            <ChatOnWhatsApp />
          </span>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden h-[95px] items-center justify-between gap-6 px-16 lg:flex">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {avatars.length > 0 ? (
            <span className="flex shrink-0" aria-hidden="true">
              {avatars.slice(0, 3).map((a, i) => (
                <Image
                  key={a.src}
                  src={a.src}
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 rounded-full border border-surface-page object-cover"
                  style={{ marginLeft: i === 0 ? 0 : -10, zIndex: 3 - i }}
                />
              ))}
            </span>
          ) : null}
          <p className="hidden type-label text-body min-[1180px]:block">
            Made to order for homes
            <br />
            across Chennai
          </p>
        </div>
        <nav aria-label="Main" className="shrink-0">
          <ul className="flex items-center gap-2">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <NavPill href={item.href} active={isActive(pathname, item.href)}>
                  {item.label}
                </NavPill>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-6">
          <EnquiryBag size={46} />
          <ChatOnWhatsApp />
        </div>
      </div>
    </header>
  );
}

/** ZENWOODS wordmark (tablet/mobile header, menu drawer). Live text, links home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "font-serif text-[22px] leading-[1.25] tracking-[0.06em] text-heading md:text-[26px]",
        className,
      )}
    >
      ZENWOODS
    </Link>
  );
}
