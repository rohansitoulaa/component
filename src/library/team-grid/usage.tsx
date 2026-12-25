import Image from "next/image";
import { TeamGrid } from "./team-grid";

export function HouseTeam() {
  return (
    <TeamGrid
      title="Who’s up when"
      people={[
        {
          time: "05:40",
          line: "Ines lights the oven.",
          name: "Ines Corrigan",
          role: "kitchen",
          image: (
            <Image
              src="/photos/plating-greens.jpg"
              alt="Forearms plating greens with a spoon"
              width={900}
              height={1200}
            />
          ),
        },
        {
          time: "07:15",
          line: "Tom cuts the herbs, if the slugs left any.",
          name: "Tom Rudge",
          role: "garden",
          note: "Back on Tuesday",
          image: (
            <Image
              src="/photos/sage-and-rosemary.jpg"
              alt="Hands holding sage and rosemary"
              width={900}
              height={1200}
            />
          ),
        },
        {
          time: "13:30",
          line: "Wyn brings the boat in before the water goes.",
          name: "Wyn Tregear",
          role: "boat",
          href: "/people/wyn",
          image: (
            <Image
              src="/photos/rope.jpg"
              alt="Two hands pulling a rope over green water"
              width={900}
              height={1200}
            />
          ),
        },
      ]}
    />
  );
}
