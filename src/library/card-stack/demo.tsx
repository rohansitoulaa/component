import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import { CardStack } from "./card-stack";
import city from "./city.svg";
import dunes from "./dunes.svg";
import fjord from "./fjord.svg";
import forest from "./forest.svg";
import type meta from "./meta";

const postcards = [
  {
    image: dunes,
    alt: "A camel crossing red dunes at sunset",
    title: "Merzouga",
    text: "The camel is called Biscuit. He bites.",
  },
  {
    image: fjord,
    alt: "A red cabin under snowy peaks by the water",
    title: "Reine",
    text: "Rain at breakfast, sun by the second coffee.",
  },
  {
    image: city,
    alt: "A tram passing lit towers at night",
    title: "Hong Kong",
    text: "Rode the tram end to end, twice.",
  },
  {
    image: forest,
    alt: "An orange tent between pine trees",
    title: "Bohinj",
    text: "Something with small feet stole the bread.",
  },
];

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <CardStack {...props} label="Postcards">
      {postcards.map(({ image, alt, title, text }) => (
        <div key={title}>
          <Image
            loading="eager"
            src={image}
            alt={alt}
            className="aspect-4/3 w-full object-cover"
          />
          <div className="flex flex-col gap-1 p-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-sm text-pretty text-muted-foreground">{text}</p>
          </div>
        </div>
      ))}
    </CardStack>
  );
}
