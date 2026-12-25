import Image from "next/image";
import { TestimonialCard } from "./testimonial-card";

export function BikeShopReview() {
  return (
    <TestimonialCard
      quote="I used to keep repairs on the back of envelopes."
      name="Tomas Varga"
      detail="Repairs bikes in Győr"
      photo={<Image src="/people/tomas.jpg" alt="" width={96} height={96} />}
      rating={4.5}
    />
  );
}
