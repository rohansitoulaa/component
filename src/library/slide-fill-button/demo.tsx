import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SlideFillButton } from "./slide-fill-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <SlideFillButton {...props}>Start the tour</SlideFillButton>;
}
