import type { DemoProps } from "@/registry/define";
import { MagneticButton } from "./magnetic-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <MagneticButton {...props}>Book a table</MagneticButton>;
}
