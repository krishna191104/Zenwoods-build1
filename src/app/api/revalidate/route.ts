import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook: on publish, refresh every cached Sanity read so the change is
 * live within seconds. Set SANITY_REVALIDATE_SECRET here and in the webhook.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: "Not configured" }, { status: 500 });
  const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret);
  if (!isValidSignature)
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  revalidateTag("sanity", "max");
  if (body?._type) revalidateTag(body._type, "max");
  return NextResponse.json({ revalidated: true, type: body?._type ?? null });
}
