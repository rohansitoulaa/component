import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Rating } from "./rating";

const meanings = ["Poor", "Not great", "Fine", "Good", "Lovely"];

export default function Demo({ readOnly, ...props }: DemoProps<typeof meta>) {
  return readOnly ? (
    <Rating {...props} readOnly label="Breakfast" value={4.3} />
  ) : (
    <Rating
      {...props}
      label="How was breakfast?"
      meanings={meanings}
      defaultValue={4}
    />
  );
}
