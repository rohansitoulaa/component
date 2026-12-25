import Image from "next/image";
import type { CSSProperties } from "react";
import type { Photo } from "../../lib/business-type";

/** A photo that fills the frame a section gives it, with its best part in view. */
export function SitePhoto({
  photo: { src, alt, focus = "50% 50%", focusPhone = focus },
  sizes,
  first,
}: {
  photo: Photo;
  /** How wide it is shown, as the `sizes` of an `<img>`. */
  sizes: string;
  /** It is on the first screen, so it doesn't wait. */
  first?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      {...(first && { loading: "eager", fetchPriority: "high" })}
      style={{ "--focus": focus, "--focus-phone": focusPhone } as CSSProperties}
      className="object-(--focus-phone) md:object-(--focus)"
    />
  );
}
