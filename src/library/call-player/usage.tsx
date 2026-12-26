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
  return (
    <CallPlayer
      key={call.id}
      title={`Call from ${call.from}`}
      headingLevel={1}
      description={`${call.time}. Answered by the assistant.`}
      src={call.recordingUrl}
      noSoundText="Ask an owner of the account to hear this call."
      duration={call.seconds}
      speakers={call.speakers}
      lines={call.lines}
      loading={call.isBeingWritten}
    />
  );
}
