"use client";

import Image from "next/image";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import { CallBar } from "./call-bar";
import type meta from "./meta";

/** Something to scroll past. It isn't part of the bar. */
const blocks = [
  {
    title: "Slide a bucket under it.",
    text: "Put an old towel in the bottom. You’ll want to sleep, and dripping is loud.",
  },
  {
    title: "Kill the lights in that room.",
    text: "At the breaker, if water is near a fixture. If the ceiling sags, shut the door and stay out.",
  },
  {
    title: "Stay off the roof.",
    text: "It’s wet, it’s dark, and it’ll still be there in the morning.",
  },
  {
    title: "Take one photo of the ceiling.",
    text: "The whole stain, with the flash on. Josie can tell a lot from the shape.",
  },
];

export default function Demo({
  secondAction,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <div className="w-full">
      <div className="px-4 py-12 md:px-8 md:py-16 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
            Before we get there
          </h2>
          <div className="relative mt-8 aspect-4/3 overflow-hidden rounded-xl bg-muted md:aspect-21/9">
            <Image
              src={photo("roof-rain", 1600)}
              alt="Rain pouring off a gutter onto dark shingles"
              fill
              loading="eager"
              sizes="100vw"
              className="object-cover object-[70%_45%]"
            />
          </div>
          <ul className="mt-8 grid gap-12">
            {blocks.map(({ title, text }) => (
              <li key={title} className="grid gap-2">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="max-w-[60ch] text-lg text-pretty">{text}</p>
              </li>
            ))}
          </ul>
          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
            From your call to the last nail
          </h2>
          <div className="relative mt-8 aspect-4/3 overflow-hidden rounded-xl bg-muted md:aspect-21/9">
            <Image
              src={photo("roof-metal-hands", 1600)}
              alt="Two gloved hands and a work boot, fastening a metal roof"
              fill
              sizes="100vw"
              className="object-cover object-[45%_55%]"
            />
          </div>
          <p className="mt-8 max-w-[60ch] text-lg text-pretty">
            Josie asks three questions. One of them is about your attic.
          </p>
        </div>
      </div>
      <CallBar
        {...props}
        call={{ label: "Call Josie", href: "tel:+15415550142" }}
        action={
          secondAction
            ? { label: "Send a photo", href: "/send-a-photo" }
            : undefined
        }
      />
    </div>
  );
}
