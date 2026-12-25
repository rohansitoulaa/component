import { PrismRingButton } from "./prism-ring-button";

export function PaletteButton({ onOpen }: { onOpen: () => void }) {
  return (
    <PrismRingButton arc={60} speed={10} onClick={onOpen}>
      Meet the palette
    </PrismRingButton>
  );
}
