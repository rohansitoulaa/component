import Image from "next/image";
import { PhotoCarousel } from "./photo-carousel";

const stops = [
  {
    src: "/photos/lane.jpg",
    alt: "Old stone houses along a narrow lane",
    name: "Our door",
    text: "Turn left. The cobbles are slippery until about ten.",
  },
  {
    src: "/photos/harbour.jpg",
    alt: "Stone houses around a harbour in the evening",
    name: "The wall",
    text: "Four minutes. Sit on the side without the gulls.",
  },
  {
    src: "/photos/cove.jpg",
    alt: "Fishing boats in a small cove",
    name: "The cove",
    text: "Eleven minutes, and only at low water.",
  },
];

export function MorningWalk() {
  return (
    <PhotoCarousel
      title="Out of the door and left, before breakfast."
      items={stops.map(({ src, alt, name, text }) => ({
        name,
        text,
        image: <Image src={src} alt={alt} width={1600} height={1200} />,
      }))}
    />
  );
}
