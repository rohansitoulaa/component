import type { DemoProps } from "@/registry/define";
import { CubeFlipButton } from "./cube-flip-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <CubeFlipButton {...props} flipTo="Saturday, 10am">
      Join the workshop
    </CubeFlipButton>
  );
}
