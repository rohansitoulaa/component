"use client";

import { useRef } from "react";
import { VolumeButton } from "./volume-button";

export function Episode({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);

  return (
    <div className="flex items-center gap-2">
      <audio ref={audio} src={src} controls />
      <VolumeButton
        defaultValue={100}
        onValueChange={(value) => {
          if (audio.current) audio.current.volume = value / 100;
        }}
        onMutedChange={(muted) => {
          if (audio.current) audio.current.muted = muted;
        }}
      />
    </div>
  );
}
