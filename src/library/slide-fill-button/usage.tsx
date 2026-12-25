import { SlideFillButton } from "./slide-fill-button";

export function TourButton({ onStart }: { onStart: () => void }) {
  return (
    <SlideFillButton duration={1200} onClick={onStart}>
      Start the tour
    </SlideFillButton>
  );
}
