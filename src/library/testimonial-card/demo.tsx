import Image from "next/image";
import portrait from "./portrait.svg";
import { TestimonialCard } from "./testimonial-card";

export default function Demo() {
  return (
    <TestimonialCard
      className="max-w-lg"
      quote="I used to keep repairs on the back of envelopes. Last month I found one from 2019, and the bike was still here."
      name="Tomas Varga"
      detail="Repairs bikes in Győr"
      photo={<Image loading="eager" src={portrait} alt="" />}
      rating={4.5}
    />
  );
}
