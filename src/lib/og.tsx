import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * Share images (Open Graph / WhatsApp / X previews), drawn from the templates
 * in public/og: a coloured panel with the title on the left, the photo on the
 * right. 1200×630 PNG, generated at build time for every product and post.
 */
export const ogSize = { width: 1200, height: 630 };

const colours = {
  wine: "#561c1f",
  olive: "#74733f",
  ivory: "#f8f2e8",
  media: "#ece4d6",
};

async function font(file: string) {
  return readFile(path.join(process.cwd(), "assets/fonts", file));
}

/** Local seed images are read from disk; Sanity images are fetched as JPEG. */
async function photoSrc(src?: string | null): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith("http")) {
    const u = new URL(src);
    u.searchParams.set("fm", "jpg");
    u.searchParams.set("w", "1040");
    return u.toString();
  }
  try {
    const data = await readFile(path.join(process.cwd(), "public", src));
    const type = src.endsWith(".png") ? "image/png" : "image/jpeg";
    return `data:${type};base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function renderOgImage({
  eyebrow,
  title,
  subtitle,
  photo,
  tone,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  photo?: string | null;
  tone: "wine" | "olive";
}) {
  const [serif, sans, src] = await Promise.all([
    font("YoungSerif-Regular.ttf"),
    font("KumbhSans-Medium.ttf"),
    photoSrc(photo),
  ]);
  const titleSize = title.length > 48 ? 50 : title.length > 16 ? 56 : 64;

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: colours.media }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: 680,
          height: "100%",
          padding: "0 64px",
          background: colours[tone],
          color: colours.ivory,
        }}
      >
        <div style={{ fontFamily: "Kumbh Sans", fontSize: 14, letterSpacing: 1.4 }}>
          {eyebrow.toUpperCase()}
        </div>
        <div
          style={{
            fontFamily: "Young Serif",
            fontSize: titleSize,
            lineHeight: 1.1,
            marginTop: 20,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div style={{ fontFamily: "Young Serif", fontSize: 28, lineHeight: 1.25, marginTop: 20 }}>
            {subtitle}
          </div>
        ) : null}
        <div style={{ fontFamily: "Kumbh Sans", fontSize: 14, letterSpacing: 1.4, marginTop: 24 }}>
          ZENWOODS
        </div>
      </div>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the browser
        <img
          src={src}
          alt=""
          width={520}
          height={630}
          style={{ width: 520, height: 630, objectFit: "cover" }}
        />
      ) : null}
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Young Serif", data: serif, weight: 400, style: "normal" },
        { name: "Kumbh Sans", data: sans, weight: 500, style: "normal" },
      ],
    },
  );
}
