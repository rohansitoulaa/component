import type { DemoProps } from "@/registry/define";
import { EncryptButton } from "./encrypt-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <EncryptButton {...props}>Unlock the vault</EncryptButton>;
}
