import type { DemoProps } from "@/registry/define";
import { LightGlassButton } from "./light-glass-button";
import type meta from "./meta";

/** Glass needs something behind it. */
export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <div className="relative isolate flex items-center justify-center px-8 py-7">
      <span
        aria-hidden
        className="absolute top-0 left-2 -z-10 size-20 rounded-full bg-primary/60"
      />
      <span
        aria-hidden
        className="absolute right-4 bottom-0 -z-10 h-16 w-24 rounded-2xl bg-destructive/50"
      />
      <LightGlassButton {...props}>Open the gallery</LightGlassButton>
    </div>
  );
}
