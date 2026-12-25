import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { NeonGlowButton } from "./neon-glow-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <NeonGlowButton {...props}>Join the late show</NeonGlowButton>;
}
