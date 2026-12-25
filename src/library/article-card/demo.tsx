"use client";

import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ArticleCard } from "./article-card";
import tide from "./tide.svg";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <ArticleCard
      {...props}
      className="max-w-2xl"
      onClick={(event) => event.preventDefault()}
      href="#tide-table"
      image={
        <Image
          loading="eager"
          src={tide}
          alt="A boat on the sand beside a tide marker"
        />
      }
      title="Who writes the tide table?"
      summary="A gauge on a pier, eighteen years of readings and one patient office in Liverpool."
      date="2026-11-12"
    />
  );
}
