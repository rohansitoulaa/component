"use client";

import { useState } from "react";
import { CallPlayer, type CallLine, type CallSpeaker } from "./call-player";

type Call = {
  id: string;
  from: string;
  /** Words, such as "Monday 4 October, 19:42". */
  time: string;
  seconds: number;
  /** An address that expires. Missing if this person may not listen. */
  recordingUrl?: string;
  speakers: CallSpeaker[];
  lines: CallLine[];
  isBeingWritten: boolean;
};

export function CallPage({ call }: { call: Call }) {
  const [src, setSrc] = useState(call.recordingUrl);

  return (
    <CallPlayer
      key={call.id}
      title={`Call from ${call.from}`}
      headingLevel={1}
      description={`${call.time}. Answered by the assistant.`}
      src={src}
      // It has expired while the page was open. The place in the call stays.
      onError={async () => {
        const response = await fetch(`/api/calls/${call.id}/recording`);
        if (response.ok) setSrc((await response.json()).url);
      }}
      noSoundText="Ask an owner of the account to hear this call."
      duration={call.seconds}
      speakers={call.speakers}
      lines={call.lines}
      loading={call.isBeingWritten}
    />
  );
}
