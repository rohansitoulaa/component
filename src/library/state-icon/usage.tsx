import { useState } from "react";
import { IconButton } from "@/library/icon-button/icon-button";
import { StateIcon } from "./state-icon";

export function PlayButton() {
  const [playing, setPlaying] = useState(false);
  return (
    <IconButton
      label={playing ? "Pause" : "Play"}
      onClick={() => setPlaying(!playing)}
    >
      <StateIcon name={playing ? "pause" : "play"} />
    </IconButton>
  );
}
