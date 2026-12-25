import Image from "next/image";
import Link from "next/link";
import { PropertyCard } from "./property-card";

export function OrchardLane({ sold }: { sold: boolean }) {
  return (
    <PropertyCard
      linkComponent={Link}
      href="/homes/27-orchard-lane"
      photo={
        <Image
          src="/homes/27-orchard-lane.jpg"
          alt="Brick bungalow behind a wide lawn"
          fill
          sizes="24rem"
        />
      }
      status={sold ? "Sold" : "For sale"}
      closed={sold}
      price={348500}
      address="27 Orchard Lane, Millbrook"
      beds={3}
      baths={2}
      area={1680}
    />
  );
}
