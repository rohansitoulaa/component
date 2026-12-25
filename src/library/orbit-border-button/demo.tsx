import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { OrbitBorderButton } from "./orbit-border-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <OrbitBorderButton {...props}>Upgrade to Studio</OrbitBorderButton>;
}
