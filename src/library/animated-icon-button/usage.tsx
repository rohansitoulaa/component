import { AnimatedIconButton } from "./animated-icon-button";

export function RowActions({ remove, pin }: Record<string, () => void>) {
  return (
    <>
      <AnimatedIconButton label="Delete row" icon="trash" onClick={remove} />
      <AnimatedIconButton label="Pin row" motion="hop" onClick={pin}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M12 15.5V21M8.5 3.5h7l-1 6 3 3.5v2.5h-11V13l3-3.5-1-6Z" />
        </svg>
      </AnimatedIconButton>
    </>
  );
}
