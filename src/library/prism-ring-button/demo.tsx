import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PrismRingButton } from "./prism-ring-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <PrismRingButton {...props}>Meet the palette</PrismRingButton>;
}
