import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { RadialRevealButton } from "./radial-reveal-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <RadialRevealButton {...props}>View the collection</RadialRevealButton>
  );
}
