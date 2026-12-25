import { MagnetLinesButton } from "./magnet-lines-button";

export function LabButton({ onOpen }: { onOpen: () => void }) {
  return (
    <MagnetLinesButton strength={1.4} onClick={onOpen}>
      Explore the lab
    </MagnetLinesButton>
  );
}
