import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import { Card } from "./card";
import harbour from "./harbour.svg";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <Card
      {...props}
      className="max-w-sm"
      image={
        <Image
          loading="eager"
          src={harbour}
          alt="Three swimmers beside a wooden pier"
        />
      }
      title="Saturday harbour swim"
      description="7:30 at the old pier, 800 metres"
      footer={
        <a
          href="#harbour-swim"
          onClick={(event) => event.preventDefault()}
          className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Join the swim
        </a>
      }
    >
      Bring a bright cap. There is hot tea on the slipway after.
    </Card>
  );
}
