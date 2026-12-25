"use client";

import Image from "next/image";
import { Button } from "@/library/button/button";
import { photo } from "@/lib/photos";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Skeleton } from "./skeleton";

export default function Demo({ loading }: DemoProps<typeof meta>) {
  return (
    <article
      aria-busy={loading}
      className="w-full max-w-sm rounded-xl border border-border bg-card p-4 text-left text-card-foreground"
    >
      <Skeleton loading={loading} shape="block" label="Getting the recipe">
        <Image
          src={photo("pasta-bowl", 720)}
          alt=""
          width={720}
          height={405}
          className="aspect-video w-full rounded-lg object-cover"
        />
      </Skeleton>
      <h3 className="mt-4 text-xl font-semibold text-balance">
        <Skeleton loading={loading}>Lemon spaghetti for two</Skeleton>
      </h3>
      <p className="mt-1 text-pretty text-muted-foreground">
        <Skeleton loading={loading}>
          Zest first, then squeeze. The pasta water does the rest, so keep a cup
          of it back.
        </Skeleton>
      </p>
      <Skeleton loading={loading} shape="block" className="mt-4 w-fit">
        <Button variant="secondary">Cook this tonight</Button>
      </Skeleton>
    </article>
  );
}
