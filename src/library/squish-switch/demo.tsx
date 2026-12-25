import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SquishSwitch } from "./squish-switch";

export default function Demo(props: DemoProps<typeof meta>) {
  return <SquishSwitch {...props} aria-label="Sound" />;
}
