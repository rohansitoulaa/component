import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StarfieldButton } from "./starfield-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <StarfieldButton {...props}>Watch the launch</StarfieldButton>;
}
