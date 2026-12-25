import { LiquidCarveButton } from "./liquid-carve-button";

export function CollectionButton({ onOpen }: { onOpen: () => void }) {
  return (
    <LiquidCarveButton fill="foreground" size={44} onClick={onOpen}>
      See the collection
    </LiquidCarveButton>
  );
}
