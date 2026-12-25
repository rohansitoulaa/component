import { WaterButton } from "./water-button";

export function BookLane({ onBook }: { onBook: () => void }) {
  return (
    <WaterButton level={0.6} onClick={onBook}>
      Book a swim
    </WaterButton>
  );
}
