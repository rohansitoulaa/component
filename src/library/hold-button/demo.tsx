import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { HoldButton } from "./hold-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <HoldButton {...props} doneLabel="Deleted">
      Hold to delete
    </HoldButton>
  );
}
