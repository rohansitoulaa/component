import { TiltButton } from "./tilt-button";

export function SeatButton() {
  return (
    <TiltButton maxTilt={12} glare={false}>
      Reserve a seat
    </TiltButton>
  );
}
