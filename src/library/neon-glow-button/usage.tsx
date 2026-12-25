import { NeonGlowButton } from "./neon-glow-button";

export function TicketButton({ onBuy }: { onBuy: () => void }) {
  return (
    <NeonGlowButton color="var(--destructive)" onClick={onBuy}>
      Join the late show
    </NeonGlowButton>
  );
}
