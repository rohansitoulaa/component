import Image from "next/image";
import { FlipCard } from "./flip-card";

export function PlantCard() {
  return (
    <FlipCard
      image={
        <Image
          src="/plants/monstera.jpg"
          alt="A monstera in a clay pot"
          width={800}
          height={600}
        />
      }
      title="Monstera"
      flipLabel="Care notes"
      returnLabel="Back to the plant"
      back={<p>Water every 9 days, less in winter.</p>}
    >
      Grows a new split leaf about once a month in summer.
    </FlipCard>
  );
}
