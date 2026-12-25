"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { CallToAction } from "./call-to-action";
import type meta from "./meta";

export default function Demo({
  quiet,
  description,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <CallToAction
      {...props}
      className="w-full"
      title="It’s 23:40 and the freezer is humming again."
      description={
        description &&
        "Type it, lock up, go home. Marcus reads it at 05:55, before he turns on the ovens."
      }
      action={{ label: "Write tonight’s note", href: "/start" }}
      quietAction={
        quiet
          ? { label: "Read a week of real ones", href: "/notes" }
          : undefined
      }
      image={
        <Image
          src={photo("night-counter", 1800)}
          alt="A lit bakery counter at night, the rest of the shop dark"
          fill
          loading="eager"
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-[25%_50%]"
        />
      }
    />
  );
}
