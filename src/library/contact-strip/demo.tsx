"use client";

import Image from "next/image";
import { photo as getPhoto } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { ContactStrip } from "./contact-strip";
import type meta from "./meta";

export default function Demo({
  time,
  photo,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <ContactStrip
      {...props}
      className="w-full"
      now={`${time}:00`}
      shifts={[
        { from: "21:00", to: "06:00", line: "Odile’s on until six. Ring her." },
        {
          from: "06:00",
          to: "14:00",
          line: "Marcus is on until two. Ring him.",
        },
      ]}
      fallback="Nobody’s on until nine tonight. Write, Odile reads it first."
      phone={{ label: "(503) 555-0188", href: "tel:+15035550188" }}
      email="hello@leftnote.example"
      image={
        photo && (
          <Image
            src={getPhoto("night-counter", 2400)}
            alt="A lit bakery counter at night with nobody at it"
            fill
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="object-[25%_50%]"
          />
        )
      }
    />
  );
}
