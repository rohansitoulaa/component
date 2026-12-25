"use client";

import Image from "next/image";
import { photo, type PhotoName } from "@/lib/photos";
import { HeroPhoto } from "@/library/hero-photo/hero-photo";
import type { DemoProps } from "@/registry/define";
import { HeaderFullscreen } from "./header-fullscreen";
import type meta from "./meta";

const links: { label: string; href: string; name: PhotoName; focus: string }[] =
  [
    { label: "Rooms", href: "/rooms", name: "room-window", focus: "50% 65%" },
    { label: "Kitchen", href: "/kitchen", name: "fish-oven", focus: "50% 45%" },
    {
      label: "The house",
      href: "/house",
      name: "customs-house",
      focus: "50% 65%",
    },
    { label: "Boats", href: "/boats", name: "green-boat", focus: "50% 50%" },
    {
      label: "Getting here",
      href: "/getting-here",
      name: "cove",
      focus: "60% 60%",
    },
  ];

export default function Demo({ pictures, ...props }: DemoProps<typeof meta>) {
  return (
    <div className="relative w-full">
      <HeaderFullscreen
        {...props}
        logo="Tidewaiter"
        action={{ label: "Book", href: "/book" }}
        links={links.map(({ name, focus, ...link }) => ({
          ...link,
          image: pictures && (
            <Image
              src={photo(name, 1600)}
              alt=""
              fill
              sizes="(min-width: 1024px) 60vw, 1px"
              style={{ objectPosition: focus }}
            />
          ),
        }))}
        footnote="Low water today, 16:17. The mud walk is open from three until six."
      />
      {/* Something to lie over. It isn't part of the header. */}
      <HeroPhoto
        className="pt-28 md:pt-32 xl:pt-40"
        title={
          <>
            The tide leaves at&nbsp;four. <br />
            You don’t have&nbsp;to.
          </>
        }
        description={
          <>Nine rooms in the old customs house&nbsp;at&nbsp;Saltreath.</>
        }
        focus="50% 100%"
        narrowFocus="30% 100%"
        media={
          <Image
            src={photo("boat-dusk", 2400)}
            alt="A sailing boat lying on wet mud at low tide, under a pink and blue evening sky"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 100vw, 250vw"
          />
        }
      />
    </div>
  );
}
