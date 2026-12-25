import { VenomButton } from "./venom-button";

export function EnterButton({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="p-16">
      <VenomButton onClick={onEnter}>Let it in</VenomButton>
    </div>
  );
}
