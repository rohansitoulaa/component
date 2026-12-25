import { LightGlassButton } from "./light-glass-button";

export function CoverAction({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="grid h-80 place-items-center bg-[url(/cover.jpg)] bg-cover">
      <LightGlassButton frost={75} onClick={onOpen}>
        Open the gallery
      </LightGlassButton>
    </div>
  );
}
