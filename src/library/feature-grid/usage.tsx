import Image from "next/image";
import { FeatureGrid } from "./feature-grid";

export function Repairs() {
  return (
    <FeatureGrid
      title="What have you spotted?"
      items={[
        {
          title: "A brown ring on the bedroom ceiling",
          description:
            "Usually the metal round a chimney or vent, not the shingles. One morning’s work.",
          detail: "From $380",
          href: "/repairs/ceiling-stain",
        },
        {
          title: "Shingles on the lawn",
          description:
            "Photograph the lawn and the roof. Most wind damage is patched the same week.",
          detail: "From $450",
          href: "/repairs/wind",
        },
        {
          title: "Daylight through the attic boards",
          description:
            "Put a bucket under it and call. There are tarps on the truck.",
          detail: "Same day",
          href: "/repairs/emergency",
        },
      ]}
      image={
        <Image
          src="/photos/rain-on-the-roof.jpg"
          alt="Rain pouring off a gutter onto dark shingles"
          width={1200}
          height={1500}
        />
      }
    />
  );
}
