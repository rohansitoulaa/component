import { Button } from "@/library/button/button";
import { LiquidBlobs } from "./liquid-blobs";

export function RefillButton() {
  return (
    <LiquidBlobs trigger="hover" className="w-fit">
      <Button>Refill the bottle</Button>
    </LiquidBlobs>
  );
}
