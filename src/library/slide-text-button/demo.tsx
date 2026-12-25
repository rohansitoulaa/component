import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SlideTextButton } from "./slide-text-button";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <SlideTextButton {...props} hoverLabel="Open until 11">
      See the menu
    </SlideTextButton>
  );
}
