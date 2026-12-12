/**
 * WhatsApp hand-off (spec board 384:5638).
 *
 * - General "Chat on WhatsApp" buttons (header, footer, CTA bands, About, blog,
 *   FAQ) open WhatsApp directly with the greeting. No form, even if the list
 *   has pieces: the list is only sent from the Enquiry panel.
 * - The Enquiry panel opens only when products are involved. Email is the only
 *   required field; the note is optional.
 * - Link format: https://wa.me/<number>?text=<URL-encoded message>.
 */
import type { Piece } from "@/lib/store/pieces";

/** Sample number. Real value comes from Sanity siteSettings.whatsappNumber. */
export const FALLBACK_WHATSAPP_NUMBER = "918610769277";

export const GENERAL_GREETING = "Hi Zenwoods, I’d like to know more about your furniture.";

/** Digits only, e.g. "+91 86107 69277" → "918610769277". */
export function normaliseNumber(raw: string | undefined | null): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  return digits.length >= 10 ? digits : FALLBACK_WHATSAPP_NUMBER;
}

export function whatsappNumberFromEnv(): string {
  return normaliseNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
}

export function waLink(number: string, text: string): string {
  return `https://wa.me/${normaliseNumber(number)}?text=${encodeURIComponent(text)}`;
}

/** "+91 86107 69277" for display. */
export function formatNumber(number: string): string {
  const d = normaliseNumber(number);
  return d.startsWith("91") && d.length === 12 ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : `+${d}`;
}

type EnquiryInput = {
  email: string;
  /** Optional; the form does not ask for it (see README: name lookup). */
  name?: string;
  pieces: Pick<Piece, "name" | "size" | "fabric" | "finish">[];
  note?: string;
};

/**
 * Pre-filled enquiry message, matching the design's message preview:
 *
 *   Hi Zenwoods, I’m Ananya (ananya@email.com). I’d like to enquire about:
 *   • Arlo three-seater sofa: 3-seater, Oatmeal linen, Walnut
 *   • Mira oval dining table: 6 seats, Walnut
 *   Note: my wall is about 210 cm wide.
 */
export function buildEnquiryMessage({ email, name, pieces, note }: EnquiryInput): string {
  const intro = name?.trim()
    ? `Hi Zenwoods, I’m ${name.trim()} (${email.trim()}). I’d like to enquire about:`
    : `Hi Zenwoods, my email is ${email.trim()}. I’d like to enquire about:`;
  const lines = pieces.map((p) => {
    const choices = [p.size, p.fabric?.name, p.finish?.name].filter(Boolean).join(", ");
    return choices ? `• ${p.name}: ${choices}` : `• ${p.name}`;
  });
  const trimmedNote = note?.trim();
  return [intro, ...lines, ...(trimmedNote ? [`Note: ${trimmedNote}`] : [])].join("\n");
}

/** Error rules from board 393:6270. */
export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Add your email so we can send you a copy.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email, like name@email.com";
  return null;
}

/**
 * Open WhatsApp in a new tab (desktop: WhatsApp Web or the app; mobile: the app).
 * Returns false if the browser blocked the new window, so the caller can show
 * the "Couldn’t open WhatsApp. Try again." toast with Retry.
 */
export function openWhatsApp(url: string): boolean {
  const win = window.open(url, "_blank");
  if (!win) return false;
  win.opener = null;
  return true;
}
