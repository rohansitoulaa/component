import Image, { type StaticImageData } from "next/image";
import { PopIn } from "./pop-in";

export function NewArrivals({ pictures }: { pictures: StaticImageData[] }) {
  return (
    <PopIn className="grid grid-cols-3 gap-4" overshoot={12}>
      {pictures.map((picture) => (
        <Image key={picture.src} src={picture} alt="" className="rounded-xl" />
      ))}
    </PopIn>
  );
}
