import Image from "next/image";
import { TiltCard } from "./tilt-card";

export function NightWalk() {
  return (
    <TiltCard
      image={
        <Image src="/walks/night-sky.jpg" alt="" width={800} height={600} />
      }
      foreground={
        <Image
          src="/walks/lighthouse-cutout.png"
          alt="A lighthouse on a rock"
          width={800}
          height={600}
        />
      }
      title="Night walk to Skerry Light"
    >
      Four kilometres across the sand, and back before the water.
    </TiltCard>
  );
}
