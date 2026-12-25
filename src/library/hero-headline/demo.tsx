"use client";

import Image from "next/image";
import { photo as getPhoto } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { HeroHeadline } from "./hero-headline";
import type meta from "./meta";

export default function Demo({ photo, ...props }: DemoProps<typeof meta>) {
  return (
    <HeroHeadline
      {...props}
      className="w-full"
      // Words that belong together are joined by no-break spaces.
      title={"The rain found a\u00a0way\u00a0in. We’ll\u00a0find\u00a0it."}
      description="Josie Thackle and her crew fix and replace roofs around Marrow Creek. Send a photo of the ceiling and she’ll call you back the same day."
      actions={[
        { label: "Call (541) 555-0142", href: "tel:+15415550142" },
        { label: "Send a photo", href: "/send-a-photo" },
      ]}
      image={
        photo && (
          <Image
            src={getPhoto("roofer-drill", 2400)}
            alt="A man in a yellow shirt kneeling on a shingle roof, a yellow rope beside him, under a clear blue sky"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="object-[40%_60%] md:object-[50%_42%]"
          />
        )
      }
    />
  );
}
