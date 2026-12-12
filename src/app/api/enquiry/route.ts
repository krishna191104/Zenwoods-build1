import { validateEmail } from "@/lib/whatsapp";

/**
 * Placeholder for the background email copy of an enquiry (spec 384:5638:
 * "Send the email copy (and name lookup) in the background; never block the
 * WhatsApp hand-off on it"). Validates and accepts; wire an email provider
 * here in a later phase. Nothing is stored or logged.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const email = typeof body === "object" && body && "email" in body ? String(body.email) : "";
  if (validateEmail(email))
    return Response.json({ ok: false, error: "Invalid email" }, { status: 422 });
  return Response.json({ ok: true, queued: false }, { status: 202 });
}
