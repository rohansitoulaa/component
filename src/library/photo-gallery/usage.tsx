import Image from "next/image";
import { PhotoGallery } from "./photo-gallery";

const photos = [
  {
    src: "/photos/throwing.jpg",
    alt: "Clay-covered hands shaping a small white pot on a wheel",
    width: 2400,
    height: 1600,
    caption: "Monday. The first of sixty, and the only slow one.",
  },
  {
    src: "/photos/drying.jpg",
    alt: "Unfired pots on a wooden bench, seen from above",
    width: 1800,
    height: 2400,
    caption: "Wednesday. Don’t open the door, the draught cracks them.",
  },
  {
    src: "/photos/jugs.jpg",
    alt: "Four dark brown jugs",
    width: 2400,
    height: 1800,
    caption: "One bucket of dark glaze, so there are four.",
  },
];

export function Kiln() {
  return (
    <PhotoGallery
      title="Kiln 41, opened on Thursday."
      photos={photos.map(({ src, alt, ...photo }) => ({
        ...photo,
        href: src,
        image: <Image src={src} alt={alt} fill sizes="34vw" />,
        large: (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 768px) 80vw, 100vw"
          />
        ),
      }))}
    />
  );
}
