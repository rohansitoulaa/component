import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SpiderButton } from "./spider-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <SpiderButton {...props}>Swing by</SpiderButton>;
}
