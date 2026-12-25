import Image from "next/image";
import { ShapeMorph } from "./shape-morph";

export function Portrait() {
  return (
    <ShapeMorph shapes={["circle", "flower"]} trigger="hover" className="w-60">
      <Image
        src="/maya.webp"
        alt="Maya at her pottery wheel"
        width={240}
        height={240}
        className="size-full object-cover"
      />
    </ShapeMorph>
  );
}
