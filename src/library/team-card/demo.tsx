"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TeamCard } from "./team-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <TeamCard
      {...props}
      className="max-w-sm"
      name="Noor Hallam"
      jobTitle="Plans the beds, plants them too"
      photo={
        <Image
          loading="eager"
          src="https://images.unsplash.com/photo-1728706613022-55c1d7559f21?w=1000&q=80&fit=crop&auto=format"
          alt="Noor in a straw hat, kneeling by a bed of marigolds"
          fill
          sizes="(min-width: 28rem) 24rem, 100vw"
        />
      }
      contacts={[
        {
          label: "Phone",
          value: "(555) 010-0142",
          href: "tel:+15550100142",
          copy: true,
        },
        {
          label: "Email",
          value: "noor@example.com",
          href: "mailto:noor@example.com",
          copy: true,
        },
      ]}
      note="In the garden until four. Texts get answered first."
    />
  );
}
