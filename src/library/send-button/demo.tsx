"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SendButton } from "./send-button";

export default function Demo(props: DemoProps<typeof meta>) {
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const state = recording ? "stop" : text.trim() ? "send" : "record";

  return (
    <form
      className="flex w-full max-w-72 items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setText("");
      }}
    >
      <input
        aria-label="Message"
        placeholder={recording ? "Listening" : "Say hello"}
        value={text}
        disabled={recording}
        onChange={(event) => setText(event.target.value)}
        className="h-11 min-w-0 grow rounded-full border border-input bg-card px-4 text-base outline-none placeholder:text-muted-foreground focus:border-foreground"
      />
      <SendButton
        {...props}
        state={state}
        onClick={() => {
          if (state === "send") setText("");
          else setRecording(state === "record");
        }}
      />
    </form>
  );
}
