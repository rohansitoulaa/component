import Image from "next/image";
import { LightSweep } from "./light-sweep";

export function GiftCard() {
  return (
    <LightSweep trigger="hover" className="w-fit">
      <Image
        src="/gift-card.webp"
        alt="Gift card for 50 euros"
        width={320}
        height={200}
        className="rounded-2xl"
      />
    </LightSweep>
  );
}
