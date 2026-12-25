"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { ProgressCard } from "./progress-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <ProgressCard
      {...props}
      className={props.direction === "across" ? "max-w-3xl" : "max-w-md"}
      title="Your oak table"
      description="Built to order in Aarhus. The van comes on 14 May."
      steps={[
        { title: "Wood picked", detail: "Two boards from one tree, 3 April" },
        { title: "Cut and glued", detail: "Signed underneath, 21 April" },
        { title: "Oiled", detail: "Three coats, a day apart" },
        { title: "At your door", detail: "Two people carry it in" },
      ]}
    />
  );
}
