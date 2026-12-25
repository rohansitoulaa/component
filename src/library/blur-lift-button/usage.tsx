import { BlurLiftButton } from "./blur-lift-button";

export function BookingCta({ open }: { open: () => void }) {
  return (
    <BlurLiftButton
      label="Reserve a table"
      hoverLabel="See you at eight"
      onClick={open}
    />
  );
}
