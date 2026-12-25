import { StarfieldButton } from "./starfield-button";

export function LaunchButton({ onWatch }: { onWatch: () => void }) {
  return (
    <StarfieldButton density={50} onClick={onWatch}>
      Watch the launch
    </StarfieldButton>
  );
}
