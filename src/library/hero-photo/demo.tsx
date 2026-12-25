"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { HeroBookingBar, HeroPhoto } from "./hero-photo";
import type meta from "./meta";

export default function Demo({ bookingBar, ...props }: DemoProps<typeof meta>) {
  return (
    <HeroPhoto
      {...props}
      className="w-full"
      title={
        <>
          The tide leaves at&nbsp;four. <br />
          You don’t have&nbsp;to.
        </>
      }
      description={
        <>Nine rooms in the old customs house&nbsp;at&nbsp;Saltreath.</>
      }
      actions={bookingBar ? [] : [{ label: "See free rooms", href: "/rooms" }]}
      focus="50% 100%"
      narrowFocus="30% 100%"
      media={
        <Image
          src={photo("boat-dusk", 2400)}
          alt="A sailing boat lying on wet mud at low tide, under a pink and blue evening sky"
          fill
          loading="eager"
          fetchPriority="high"
          // A phone shows a narrow strip of it, so it needs more than its width.
          sizes="(min-width: 1024px) 100vw, 250vw"
        />
      }
    >
      {bookingBar && (
        <HeroBookingBar
          minDate="2027-06-11"
          defaultValue={{ arrive: "2027-06-11", leave: "2027-06-13" }}
          onSearch={async ({ arrive }) => {
            await new Promise((resolve) => setTimeout(resolve, 900));
            return arrive === "2027-06-11"
              ? {
                  text: "Three rooms are free, from £145 a night with breakfast.",
                  action: { label: "Choose a room", href: "/book" },
                }
              : "Nothing is free then. Room 5 is, on the 18th.";
          }}
        />
      )}
    </HeroPhoto>
  );
}
