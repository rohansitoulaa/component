"use client";

import type { DemoProps } from "@/registry/define";
import { FooterWordmark } from "./footer-wordmark";
import type meta from "./meta";

/** Ridges over the tall letters, the valley down between them on "ac". */
const roof = "M8 152 212 34 591 204 956 18 1066 63V6h72v86l134 54";

export default function Demo({ line, ...props }: DemoProps<typeof meta>) {
  return (
    <FooterWordmark
      {...props}
      className="w-full"
      name="Thackle"
      fullName="Thackle Roofing"
      line={line === "none" ? null : roof}
      legal="Roofs around Marrow Creek. Tarps on the truck, day or night."
      details={[
        { label: "(541) 555-0142", href: "tel:+15415550142" },
        {
          label: "josie@thackle.example",
          href: "mailto:josie@thackle.example",
        },
        { label: "The yard, 14 Mill Road, Marrow Creek" },
      ]}
      links={[
        { label: "Repairs", href: "/repairs" },
        { label: "New roofs", href: "/new-roofs" },
        { label: "Prices", href: "/prices" },
        { label: "Towns", href: "/towns" },
      ]}
    />
  );
}
