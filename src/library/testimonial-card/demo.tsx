import Image from "next/image";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import portrait from "./portrait.svg";
import { TestimonialCard } from "./testimonial-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <TestimonialCard
      {...props}
      className="max-w-lg"
      quote="I used to keep repairs on the back of envelopes. Last month I found one from 2019, and the bike was still here."
      name="Tomas Varga"
      detail="Repairs bikes in Győr"
      photo={<Image loading="eager" src={portrait} alt="" />}
    />
  );
}
