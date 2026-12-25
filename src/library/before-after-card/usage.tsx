import Image from "next/image";
import { BeforeAfterCard } from "./before-after-card";

export function RoofJob() {
  return (
    <BeforeAfterCard
      title="Eleven years of algae, one Tuesday"
      description="Washed at low pressure, tile by tile."
      before={
        <Image
          src="/jobs/roof-before.jpg"
          alt="A tiled roof, green with algae"
          fill
          sizes="32rem"
        />
      }
      after={
        <Image
          src="/jobs/roof-after.jpg"
          alt="The same roof with its orange clay showing"
          fill
          sizes="32rem"
        />
      }
      action={<a href="/jobs/roof">See the whole job</a>}
    />
  );
}
