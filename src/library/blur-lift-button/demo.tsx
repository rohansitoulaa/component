import type { DemoProps } from "@/registry/define";
import { BlurLiftButton } from "./blur-lift-button";
import type meta from "./meta";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <BlurLiftButton
      {...props}
      label="Reserve a table"
      hoverLabel="See you at eight"
      icon={
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 3h10l-.7 5a4.3 4.3 0 0 1-8.6 0L5 3Zm5 9.5V17m-3 0h6" />
        </svg>
      }
    />
  );
}
