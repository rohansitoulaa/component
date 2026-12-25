import Image from "next/image";
import { AccordionCards } from "./accordion-cards";

const seasons = [
  { title: "Spring", text: "Blossom for about ten days." },
  { title: "Autumn", text: "Pick your own, and pay by the basket." },
  { title: "Winter", text: "Pruning classes, then soup in the barn." },
];

export function OrchardYear() {
  return (
    <AccordionCards
      items={seasons.map((season) => ({
        ...season,
        image: (
          <Image
            src={`/orchard/${season.title.toLowerCase()}.jpg`}
            alt=""
            width={800}
            height={600}
          />
        ),
      }))}
    />
  );
}
