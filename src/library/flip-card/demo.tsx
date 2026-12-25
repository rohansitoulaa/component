import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { FlipCard } from "./flip-card";
import monstera from "./monstera.svg";

const care = [
  ["Water", "Every 9 days, less in winter"],
  ["Light", "Bright, away from the midday sun"],
  ["Soil", "Bark, coir and perlite"],
  ["Repot", "Every second spring"],
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <FlipCard
      {...props}
      className="max-w-xs"
      image={
        <Image
          loading="eager"
          src={monstera}
          alt="A monstera in a clay pot by a window"
        />
      }
      title="Monstera"
      flipLabel="Care notes"
      returnLabel="Back to the plant"
      back={
        <dl className="flex flex-col gap-4">
          {care.map(([name, value]) => (
            <div key={name}>
              <dt className="font-semibold">{name}</dt>
              <dd className="text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      }
    >
      Grows a new split leaf about once a month in summer.
    </FlipCard>
  );
}
