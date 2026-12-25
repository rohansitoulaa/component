"use client";

import { useState } from "react";
import { IconButton } from "@/library/icon-button/icon-button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { StateIcon } from "./state-icon";

export default function Demo({ size, ...props }: DemoProps<typeof meta>) {
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const icon = { ...props, size };
  const box = { width: size + 24, height: size + 24 };

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <IconButton
        label={playing ? "Pause" : "Play"}
        style={box}
        onClick={() => setPlaying(!playing)}
      >
        <StateIcon {...icon} name={playing ? "pause" : "play"} />
      </IconButton>
      <IconButton
        label={open ? "Close menu" : "Open menu"}
        style={box}
        onClick={() => setOpen(!open)}
      >
        <StateIcon {...icon} name={open ? "close" : "menu"} />
      </IconButton>
      <IconButton
        label={saved ? "Remove from saved" : "Save"}
        style={box}
        onClick={() => setSaved(!saved)}
      >
        <StateIcon {...icon} name={saved ? "heart-filled" : "heart"} />
      </IconButton>
    </div>
  );
}
