import type { DemoProps } from "@/registry/define";
import { Loader } from "./loader";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return <Loader {...props} label="Looking for a table on Friday" />;
}
