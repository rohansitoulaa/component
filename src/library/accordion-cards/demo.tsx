import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import { AccordionCards } from "./accordion-cards";
import autumn from "./autumn.svg";
import type meta from "./meta";
import spring from "./spring.svg";
import summer from "./summer.svg";
import winter from "./winter.svg";

const seasons = [
  {
    title: "Spring",
    text: "Blossom for about ten days. Come on a weekday for a quiet row.",
    image: <Image loading="eager" src={spring} alt="Apple trees in blossom" />,
  },
  {
    title: "Summer",
    text: "Long tables under the old trees every Friday.",
    image: <Image loading="eager" src={summer} alt="Green trees in the sun" />,
  },
  {
    title: "Autumn",
    text: "Pick your own, and pay by the basket at the gate.",
    image: (
      <Image loading="eager" src={autumn} alt="Red trees and a full basket" />
    ),
  },
  {
    title: "Winter",
    text: "Pruning classes, then soup in the barn.",
    image: <Image loading="eager" src={winter} alt="Bare trees in the snow" />,
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return <AccordionCards {...props} items={seasons} />;
}
