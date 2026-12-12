"use client";

import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/icons/Icon";
import { buttonClasses, type ButtonVariant } from "@/components/ui/Button";
import { useGeneralWhatsAppLink } from "./SiteData";

/**
 * General "Chat on WhatsApp" button: a plain link to wa.me with the greeting,
 * so it works without JavaScript and never opens the enquiry panel (spec 384:5638).
 */
export function ChatOnWhatsApp({
  variant = "primary",
  fullWidth,
  className,
  children = "Chat on WhatsApp",
  withIcon = false,
}: {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
  withIcon?: boolean;
}) {
  const href = useGeneralWhatsAppLink();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses({ variant, fullWidth, className })}
    >
      {withIcon ? <WhatsAppIcon size={18} /> : null}
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}
