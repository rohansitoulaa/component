"use client";

import type { DemoProps } from "@/registry/define";
import { Breadcrumbs } from "./breadcrumbs";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <div
      className="w-full max-w-2xl min-w-0"
      onClick={(event) => {
        if ((event.target as Element).closest("a")) event.preventDefault();
      }}
    >
      <Breadcrumbs
        {...props}
        items={[
          { label: "Recipes", href: "#recipes" },
          { label: "From grandmother", href: "#grandmother" },
          { label: "Winter", href: "#winter" },
          { label: "Bread and buns", href: "#bread" },
          { label: "Rye, the second try", href: "#rye" },
        ]}
      />
      <p className="mt-3 text-pretty">
        Less water this time. She wrote “a cup”, and hers was the small blue
        one.
      </p>
    </div>
  );
}
