import { RippleButton } from "./ripple-button";

export function AddToOrder({ onAdd }: { onAdd: () => void }) {
  return (
    <RippleButton variant="outline" onClick={onAdd}>
      Add to order
    </RippleButton>
  );
}
