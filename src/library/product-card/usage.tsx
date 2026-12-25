import Image from "next/image";
import { ProductCard } from "./product-card";

type KettleProps = {
  inBasket: number;
  setInBasket: (quantity: number) => void;
};

export function Kettle({ inBasket, setInBasket }: KettleProps) {
  return (
    <ProductCard
      images={["front", "side"].map((view) => (
        <Image
          key={view}
          src={`/shop/kettle-${view}.jpg`}
          alt={`Enamel kettle, ${view} view`}
          width={640}
          height={640}
        />
      ))}
      title="Enamel kettle"
      href="/shop/enamel-kettle"
      price={48.5}
      quantity={inBasket}
      onQuantityChange={setInBasket}
      max={6}
    />
  );
}
