"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { HeroBookingBar, HeroPhoto } from "./hero-photo";

export function HotelHero({ today }: { today: string }) {
  const router = useRouter();

  return (
    <HeroPhoto
      title="The tide leaves at four. You don’t have to."
      description="Nine rooms in the old customs house at Saltreath."
      focus="50% 100%"
      narrowFocus="30% 100%"
      media={
        <Image
          src="/photos/boat-at-dusk.jpg"
          alt="A sailing boat lying on wet mud at low tide, under an evening sky"
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 100vw, 250vw"
        />
      }
    >
      <HeroBookingBar
        minDate={today}
        action="/rooms"
        onSearch={({ arrive, leave, guests }) =>
          router.push(`/rooms?arrive=${arrive}&leave=${leave}&guests=${guests}`)
        }
      />
    </HeroPhoto>
  );
}
