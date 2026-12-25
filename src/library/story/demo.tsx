"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Story } from "./story";

const people = [
  { name: "Josie Thackle", text: "Calls and chimneys" },
  { name: "Wes Amaro", text: "Shingles" },
  { name: "Dean Pruitt", text: "Metal" },
  { name: "Biscuit", text: "Guards the yard, badly" },
];

export default function Demo({ list, ...props }: DemoProps<typeof meta>) {
  return (
    <Story
      {...props}
      className="w-full"
      title="Josie’s dad kept hay in this yard. She keeps shingles in it."
      paragraphs={[
        "She learned on their own barn, which leaked for a whole winter because she’d nailed the flashing upside down. She still tells people about it, usually from the top of their ladder.",
        "There are two trucks now. If you ring, you get Josie. If she’s on a roof, you get the wind and then Josie.",
      ]}
      list={list ? people : []}
      image={
        <Image
          // `roofer-orange-wall` in docs/photos.md.
          src="https://images.unsplash.com/photo-1722619734320-9daad59bac19?w=1200&q=75&auto=format&fit=crop"
          alt="A roofer, tiny at the edge of an orange building, under a wide blue sky"
          fill
          loading="eager"
          sizes="(min-width: 768px) 42vw, 100vw"
          className="object-[50%_62%]"
        />
      }
    />
  );
}
