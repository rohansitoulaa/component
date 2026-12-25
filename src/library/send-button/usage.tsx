import { SendButton } from "./send-button";

export function ComposerAction({
  text,
  recorder,
  send,
}: {
  text: string;
  recorder: { active: boolean; start: () => void; stop: () => void };
  send: (text: string) => void;
}) {
  if (recorder.active) {
    return <SendButton state="stop" onClick={recorder.stop} />;
  }
  if (text.trim()) {
    return <SendButton state="send" onClick={() => send(text)} />;
  }
  return <SendButton state="record" onClick={recorder.start} />;
}
