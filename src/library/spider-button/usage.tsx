import { SpiderButton } from "./spider-button";

export function TrailerButton({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="p-16">
      <SpiderButton onClick={onPlay}>Swing by</SpiderButton>
    </div>
  );
}
