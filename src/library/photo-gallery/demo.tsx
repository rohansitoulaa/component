"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PhotoGallery } from "./photo-gallery";

const photos: {
  name: PhotoName;
  width: number;
  height: number;
  alt: string;
  caption: string;
}[] = [
  {
    name: "throwing",
    width: 3,
    height: 2,
    alt: "Clay-covered hands shaping a small white pot on a wheel",
    caption: "Monday. The first of sixty, and the only slow one.",
  },
  {
    name: "drying",
    width: 3,
    height: 4,
    alt: "Unfired pots on a wooden bench, seen from above",
    caption: "Wednesday. Don’t open the door, the draught cracks them.",
  },
  {
    name: "breakfast-bowl",
    width: 4,
    height: 3,
    alt: "White breakfast bowls, stacked and tipped over",
    caption: "Porridge comes up to the second line.",
  },
  {
    name: "collapsed",
    width: 4,
    height: 3,
    alt: "A torn, collapsed pot",
    caption: "Shelf three, at the back. It stays on the windowsill now.",
  },
  {
    name: "cup-stack",
    width: 3,
    height: 2,
    alt: "Two cups stacked at an angle",
    caption: "They stack four high. Five if nobody walks past.",
  },
  {
    name: "dark-jug",
    width: 4,
    height: 3,
    alt: "Four dark brown jugs",
    caption: "One bucket of dark glaze, so there are four.",
  },
  {
    name: "bowl-family",
    width: 4,
    height: 3,
    alt: "A large bowl with two small ones inside",
    caption: "Salad, olives, stones.",
  },
  {
    name: "mug",
    width: 3,
    height: 2,
    alt: "Two white mugs with a rust-coloured rim, one lying on its side",
    caption: "The rim is bare clay. It is where the flame came past.",
  },
  {
    name: "bottle",
    width: 4,
    height: 3,
    alt: "A knobbly bottle with two speckled cups",
    caption: "Made on a Friday afternoon, and it shows.",
  },
];

export default function Demo({
  count,
  captions,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <PhotoGallery
      {...props}
      className="w-full"
      title="Kiln 41, opened on Thursday."
      description="Fifty-seven came out whole. Press one to see the glaze."
      photos={Array.from({ length: count }, (_, index) => {
        const { name, width, height, alt, caption } =
          photos[index % photos.length];
        return {
          width,
          height,
          href: photo(name, 2000),
          caption: captions && caption,
          image: (
            <Image
              src={photo(name, 1200)}
              alt={alt}
              fill
              loading={index < 4 ? "eager" : "lazy"}
              sizes="(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw"
            />
          ),
          large: (
            <Image
              src={photo(name, 2000)}
              alt={alt}
              fill
              sizes="(min-width: 768px) 80vw, 100vw"
            />
          ),
        };
      })}
    />
  );
}
