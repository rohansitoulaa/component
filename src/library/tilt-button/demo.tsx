import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TiltButton } from "./tilt-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <TiltButton {...props}>Reserve a seat</TiltButton>;
}
