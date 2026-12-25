import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import kettle from "./kettle.svg";
import pour from "./pour.svg";
import { ProductCard } from "./product-card";
import stove from "./stove.svg";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <ProductCard
      {...props}
      className="max-w-xs"
      images={[
        <Image
          key="kettle"
          loading="eager"
          src={kettle}
          alt="Teal enamel kettle with a black handle"
        />,
        <Image key="stove" src={stove} alt="Cream kettle on a gas flame" />,
        <Image key="pour" src={pour} alt="Teal kettle filling a mug" />,
      ]}
      imagesLabel="Pictures of the kettle"
      title="Enamel kettle"
      description="1.6 litres, for gas and induction"
    />
  );
}
