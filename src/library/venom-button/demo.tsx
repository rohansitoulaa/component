import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { VenomButton } from "./venom-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return <VenomButton {...props}>Let it in</VenomButton>;
}
