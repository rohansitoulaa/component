import type { DemoProps } from "@/registry/define";
import { MagnetLinesButton } from "./magnet-lines-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <MagnetLinesButton {...props}>Explore the lab</MagnetLinesButton>;
}
