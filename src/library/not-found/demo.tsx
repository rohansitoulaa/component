"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { NotFound } from "./not-found";

const places = [
  {
    label: "Something is dripping",
    href: "/leaks",
    text: "What to put under it, and when we can be there.",
  },
  {
    label: "What a new roof costs",
    href: "/prices",
    text: "Three we did this year, with the bills.",
  },
  {
    label: "Where we work",
    href: "/towns",
    text: "Marrow Creek and forty minutes around it.",
  },
];

export default function Demo({
  help,
  phone,
  ...props
}: DemoProps<typeof meta>) {
  return (
    <NotFound
      {...props}
      className="w-full"
      title="This page blew off in the night."
      description="Or there’s a letter wrong in the address. We looked in the gutter."
      places={help === "search" ? [] : places}
      search={
        help === "places"
          ? undefined
          : {
              action: "/search",
              label: "Search Thackle Roofing",
              placeholder: "Skylight, moss",
            }
      }
      phoneText="Or ask Josie, she knows where everything is:"
      phone={
        phone
          ? { label: "(541) 555-0142", href: "tel:+15415550142" }
          : undefined
      }
    />
  );
}
