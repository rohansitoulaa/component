import type { DemoProps } from "@/registry/define";
import { LiquidSwitch } from "./liquid-switch";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <LiquidSwitch {...props} aria-label="Rain sounds" />;
}
