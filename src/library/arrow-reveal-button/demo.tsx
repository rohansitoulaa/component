import type { DemoProps } from "@/registry/define";
import { ArrowRevealButton } from "./arrow-reveal-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <ArrowRevealButton {...props}>Plan your trip</ArrowRevealButton>;
}
