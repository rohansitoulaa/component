"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { PlayerCard } from "./player-card";

const duration = 1934;

export default function Demo(props: DemoProps<typeof meta>) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(412);
  const running = playing && !props.loading && position < duration;

  // There is no sound here, so a clock stands in for it.
  useEffect(() => {
    if (!running) return;
    const clock = window.setInterval(
      () => setPosition((now) => Math.min(now + 1, duration)),
      1000,
    );
    return () => window.clearInterval(clock);
  }, [running]);

  return (
    <PlayerCard
      {...props}
      className="max-w-2xl"
      title="The tape behind the radiator"
      artist="Found in the Walls, episode 9"
      cover={
        <Image
          loading="eager"
          src="https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=800&h=800&q=80&fit=crop&auto=format"
          alt="A white cassette with its tape pulled out, on orange"
          fill
          sizes="16rem"
        />
      }
      playing={playing && position < duration}
      onPlayingChange={(next) => {
        setPlaying(next);
        if (next && position >= duration) setPosition(0);
      }}
      position={position}
      duration={duration}
      onSeek={setPosition}
    />
  );
}
