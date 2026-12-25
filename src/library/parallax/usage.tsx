import Image from "next/image";
import { Parallax } from "./parallax";

export function Hero() {
  return (
    <Parallax trigger="pointer" className="h-96 rounded-3xl">
      <Image src="/sky.webp" alt="" fill className="object-cover" />
      <div className="absolute -inset-6">
        <Image src="/ridge.webp" alt="" fill className="object-cover" />
      </div>
      <div className="absolute -inset-6">
        <Image src="/pines.webp" alt="" fill className="object-cover" />
      </div>
    </Parallax>
  );
}
