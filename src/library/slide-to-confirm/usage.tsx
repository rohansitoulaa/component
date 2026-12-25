import { SlideToConfirm } from "./slide-to-confirm";

export function PayBar({ pay }: { pay: () => Promise<void> }) {
  return (
    <SlideToConfirm label="Slide to pay" doneLabel="Paid" onConfirm={pay} />
  );
}
