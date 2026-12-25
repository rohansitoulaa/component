import Image from "next/image";
import { BentoGrid, TideTile, type Tide } from "./bento-grid";

export function AroundTheHouse({ tides, now }: { tides: Tide[]; now: string }) {
  return (
    <BentoGrid
      aria-label="Around the house"
      items={[
        {
          id: "cove",
          size: "wide",
          image: (
            <Image
              src="/photos/cove.jpg"
              alt="Fishing boats on a shingle beach below a small village"
              width={1800}
              height={1200}
            />
          ),
        },
        tides.some(({ time }) => time >= now) && {
          id: "tide",
          tone: "dark",
          content: (
            <TideTile tides={tides} now={now}>
              The mud walk is open from three until six.
            </TideTile>
          ),
        },
        {
          id: "dogs",
          tone: "muted",
          content: "Two dogs at most. Yours and ours.",
        },
        {
          id: "breakfast",
          image: (
            <Image
              src="/photos/breakfast.jpg"
              alt="Eggs, tomatoes, salmon and tea on a marble table"
              width={1200}
              height={800}
            />
          ),
          content: "Breakfast is until eleven.",
        },
      ]}
    />
  );
}
