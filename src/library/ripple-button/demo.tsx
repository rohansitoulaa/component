import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { RippleButton } from "./ripple-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <RippleButton {...props}>Add to order</RippleButton>;
}
