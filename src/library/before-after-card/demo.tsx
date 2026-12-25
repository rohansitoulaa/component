"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import { BeforeAfterCard } from "./before-after-card";
import type meta from "./meta";

const roof =
  "https://images.unsplash.com/photo-1610056868457-e61d6f9eeb86?w=1200&q=80&fit=crop&auto=format";
const sizes = "(min-width: 40rem) 32rem, 100vw";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <BeforeAfterCard
      {...props}
      className="max-w-lg"
      // One photo twice, so the tiles line up. The filter puts the algae back.
      before={
        <Image
          loading="eager"
          src={roof}
          alt="A tiled roof, green and dark with algae"
          fill
          sizes={sizes}
          className="brightness-60 hue-rotate-[35deg] saturate-45 sepia-50"
        />
      }
      after={
        <Image
          loading="eager"
          src={roof}
          alt="The same roof with its orange clay showing"
          fill
          sizes={sizes}
        />
      }
      title="Eleven years of algae, one Tuesday"
      description="Washed at low pressure, tile by tile. Four cracked ones were replaced."
    />
  );
}
