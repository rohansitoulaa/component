import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { TextArea } from "./text-area";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <TextArea
      {...props}
      label="Note for the driver"
      defaultValue="The gate code is 4417. Please leave it with Anil at the front desk."
      maxLength={240}
      className="max-w-xs"
    />
  );
}
