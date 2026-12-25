import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { WaterButton } from "./water-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <WaterButton {...props}>Book a swim</WaterButton>;
}
