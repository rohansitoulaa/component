import Image from "next/image";
import { HeroSplit } from "./hero-split";

export function ShopHero() {
  return (
    <HeroSplit
      title="Bowls for soup eaten standing up."
      description="Speckled stoneware, thrown in Hathersby. It goes in the dishwasher."
      actions={[{ label: "See the bowls", href: "/shop/bowls" }]}
      tag={{ label: "Small bowl", price: "£18", href: "/shop/small-bowl" }}
      image={
        <Image
          src="/photos/small-bowl.jpg"
          alt="Two small speckled bowls, one tipped inside the other"
          width={2000}
          height={1500}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 768px) 60vw, 107vw"
          className="object-[50%_70%]"
        />
      }
    />
  );
}
