"use client";

import type { DemoProps } from "@/registry/define";
import { LogoRow } from "./logo-row";
import type meta from "./meta";

/** Made up, each set a little differently, the way real ones are. */
const kitchens = [
  { name: "Marrow & Tine", look: "font-bold tracking-[-0.04em]" },
  { name: "the low table", look: "font-normal tracking-normal" },
  { name: "Ostlerie", look: "font-semibold tracking-[0.08em]" },
  { name: "Bar Quillon", look: "font-extrabold tracking-[-0.02em]" },
  { name: "SALTPAN", look: "font-medium tracking-[0.2em]" },
  { name: "Aunt Ferrel’s", look: "font-semibold tracking-[-0.03em]" },
  { name: "Noon + Nine", look: "font-bold tracking-normal" },
  { name: "Withy House", look: "font-normal tracking-[0.04em]" },
  { name: "dovecot street", look: "font-bold tracking-[-0.05em]" },
  { name: "KELP", look: "font-extrabold tracking-[0.12em]" },
  { name: "Old Brinery", look: "font-medium tracking-[-0.02em]" },
  { name: "Six Spoons", look: "font-semibold tracking-normal" },
];

export default function Demo({ count, ...props }: DemoProps<typeof meta>) {
  return (
    <LogoRow
      {...props}
      className="w-full"
      title="The same bowls, washed and back out twice a night."
      description="These kitchens eat off them, drop them and order more."
      items={kitchens.slice(0, count).map(({ name, look }) => ({
        name,
        logo: <span className={look}>{name}</span>,
      }))}
    />
  );
}
