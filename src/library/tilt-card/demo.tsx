import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import lighthouse from "./lighthouse.svg";
import type meta from "./meta";
import night from "./night.svg";
import { TiltCard } from "./tilt-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <TiltCard
      {...props}
      className="max-w-sm"
      image={<Image loading="eager" src={night} alt="" />}
      foreground={
        <Image
          loading="eager"
          src={lighthouse}
          alt="A lighthouse on a rock, lit at night"
        />
      }
      title="Night walk to Skerry Light"
      footer={<span className="font-medium">Friday, low tide at 21:40</span>}
    >
      Four kilometres across the sand, and back before the water.
    </TiltCard>
  );
}
