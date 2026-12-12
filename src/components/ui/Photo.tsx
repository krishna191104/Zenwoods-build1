import Image, { type ImageProps } from "next/image";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

type PhotoProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt: string;
  /** Classes for the frame (radius, aspect ratio). The image fills it. */
  frameClassName?: string;
};

/**
 * Photo frame: a fixed aspect-ratio box (no layout shift) with a next/image
 * filling it. Falls back to a surface-media placeholder when there is no image.
 * Add `zw-card-media` to the frame to get the card hover zoom.
 */
export function Photo({
  src,
  alt,
  frameClassName,
  className,
  sizes = "100vw",
  quality = 80,
  ...rest
}: PhotoProps) {
  return (
    <div className={cn("relative overflow-hidden bg-surface-media", frameClassName)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          quality={quality}
          className={cn("object-cover", className)}
          {...rest}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex items-center justify-center text-muted"
        >
          <Icon name="image" size={28} />
        </div>
      )}
    </div>
  );
}
