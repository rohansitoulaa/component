"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { PlayerCard } from "./player-card";

export function Episode() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  return (
    <>
      <audio
        ref={audio}
        src="/episodes/9.mp3"
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      />
      <PlayerCard
        title="The tape behind the radiator"
        artist="Found in the Walls, episode 9"
        cover={
          <Image
            src="/covers/9.jpg"
            alt="A white cassette"
            fill
            sizes="16rem"
          />
        }
        playing={playing}
        onPlayingChange={(next) => {
          // Browsers may refuse to play, and then it stays paused.
          if (next) audio.current?.play().catch(() => setPlaying(false));
          else audio.current?.pause();
        }}
        position={position}
        duration={duration}
        onSeek={(next) => {
          if (audio.current) audio.current.currentTime = next;
          setPosition(next);
        }}
      />
    </>
  );
}
