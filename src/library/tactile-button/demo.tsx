import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TactileButton } from "./tactile-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <TactileButton {...props}>Check answer</TactileButton>;
}
