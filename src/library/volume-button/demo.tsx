import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { VolumeButton } from "./volume-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <VolumeButton {...props} />;
}
