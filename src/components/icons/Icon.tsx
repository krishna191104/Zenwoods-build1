import type { SVGProps } from "react";

/**
 * Zenwoods icons ("Icons · Lucide 1.5px", Figma 90:624), plus the few glyphs the
 * design draws as text (✕, +, ✓, →), redrawn as SVG so they render the same in
 * every font. Strokes use currentColor; set the colour with a text-* utility.
 * Paths are Figma's own exports (20×20, 1.25px stroke = Lucide 1.5 at 24).
 */
const paths = {
  "arrow-right": (
    <>
      <path d="M4.167 10h11.666" />
      <path d="M10 4.167 15.833 10 10 15.833" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M5.833 14.167 14.167 5.833" />
      <path d="M5.833 5.833h8.334v8.334" />
    </>
  ),
  "chevron-right": <path d="M7.5 15 12.5 10 7.5 5" />,
  "chevron-down": <path d="M5 7.5 10 12.5 15 7.5" />,
  "chevron-left": <path d="M12.5 15 7.5 10 12.5 5" />,
  menu: (
    <>
      <path d="M3.333 5h13.334" />
      <path d="M3.333 10h13.334" />
      <path d="M3.333 15h13.334" />
    </>
  ),
  x: (
    <>
      <path d="M15 5 5 15" />
      <path d="M5 5l10 10" />
    </>
  ),
  plus: (
    <>
      <path d="M10 4.167v11.666" />
      <path d="M4.167 10h11.666" />
    </>
  ),
  minus: <path d="M4.167 10h11.666" />,
  check: <path d="m4.167 10.417 3.75 3.75 7.916-8.334" />,
  ruler: (
    <>
      <path d="M17.75 12.75a2 2 0 0 1 0 2.833l-2.167 2.167a2 2 0 0 1-2.833 0L2.25 7.25a2 2 0 0 1 0-2.833L4.417 2.25a2 2 0 0 1 2.833 0z" />
      <path d="m12.083 10.417 1.667-1.667" />
      <path d="M9.583 7.917 11.25 6.25" />
      <path d="M7.083 5.417 8.75 3.75" />
      <path d="m14.583 12.917 1.667-1.667" />
    </>
  ),
  "message-circle": <path d="M6.583 16.667A7.5 7.5 0 1 0 3.333 13.417L1.667 18.333z" />,
  search: (
    <>
      <circle cx="9.167" cy="9.167" r="6.667" />
      <path d="m17.5 17.5-3.583-3.583" />
    </>
  ),
  image: (
    <>
      <rect x="2.5" y="2.5" width="15" height="15" rx="1.667" />
      <circle cx="7.5" cy="7.5" r="1.667" />
      <path d="m17.5 12.5-2.575-2.575a1.667 1.667 0 0 0-2.35 0L5 17.5" />
    </>
  ),
} as const;

export type IconName = keyof typeof paths;

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  name: IconName;
  /** Rendered size in px (default 20). Stroke scales with it, like in Figma. */
  size?: number;
  /** Stroke width in the 20px viewBox (default 1.25). */
  strokeWidth?: number;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
};

export function Icon({ name, size = 20, strokeWidth = 1.25, title, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {paths[name]}
    </svg>
  );
}

/** icon/bag from the Enquiry Bag (22×22, 1.375px stroke). */
export function BagIcon({ size = 22, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.375}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d="M5.042 7.333h11.916l-1.1 11.184H6.142z" strokeLinejoin="round" />
      <path d="M8.25 9.167V5.958a2.75 2.75 0 0 1 5.5 0v3.209" strokeLinecap="round" />
    </svg>
  );
}

/** icon/whatsapp from the WhatsApp FAB (26×26): outline bubble + filled handset. */
export function WhatsAppIcon({ size = 26, ...rest }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path
        d="M13 3.25a9.75 9.75 0 0 0-8.45 14.625l-1.3 4.875 4.984-1.3A9.75 9.75 0 1 0 13 3.25Z"
        stroke="currentColor"
        strokeWidth={1.733}
        strokeLinejoin="round"
      />
      <path
        d="M8.667 10.148c0 3.791 3.25 7.041 7.041 7.041l1.084-1.733-2.167-1.083-1.083.866c-1.084-.433-2.167-1.516-2.6-2.6l.866-1.083-1.083-2.167z"
        fill="currentColor"
      />
    </svg>
  );
}
