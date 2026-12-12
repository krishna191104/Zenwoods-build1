"use client";

import { Icon, WhatsAppIcon } from "@/components/icons/Icon";
import { toast } from "@/lib/store/toast";
import { cn } from "@/lib/cn";

/**
 * Share (Figma 355:23701 right column; 427:863 inline on mobile):
 * WhatsApp opens a share to any contact, Copy link copies the page URL.
 */
export function ShareLinks({
  title,
  path,
  layout = "column",
  className,
}: {
  title: string;
  path: string;
  layout?: "column" | "row";
  className?: string;
}) {
  const url = () => new URL(path, window.location.origin).toString();
  const item =
    "inline-flex min-h-11 items-center gap-2 type-body-sm text-body underline-offset-4 hover:text-heading hover:underline";

  return (
    <div className={className}>
      <p
        id={`share-${layout}`}
        className={cn("type-label text-muted", layout === "row" && "mr-2 inline-block")}
      >
        Share
      </p>
      <ul
        aria-labelledby={`share-${layout}`}
        className={cn(
          "flex",
          layout === "column" ? "mt-2 flex-col" : "inline-flex flex-wrap gap-x-4",
        )}
      >
        <li>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(title)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(`${title} ${url()}`)}`;
            }}
            className={item}
          >
            <WhatsAppIcon size={18} aria-hidden="true" />
            WhatsApp
            <span className="sr-only"> (opens WhatsApp)</span>
          </a>
        </li>
        <li>
          <button
            type="button"
            className={item}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url());
                toast({ message: "Link copied", icon: "check", duration: 3000 });
              } catch {
                toast({
                  message: "Couldn’t copy the link. Copy it from the address bar.",
                  tone: "error",
                  duration: 5000,
                });
              }
            }}
          >
            <Icon name="arrow-up-right" size={18} aria-hidden="true" />
            Copy link
          </button>
        </li>
      </ul>
    </div>
  );
}
