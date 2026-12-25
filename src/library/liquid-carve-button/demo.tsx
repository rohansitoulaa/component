import type { DemoProps } from "@/registry/define";
import { LiquidCarveButton } from "./liquid-carve-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <LiquidCarveButton {...props}>See the collection</LiquidCarveButton>;
}
