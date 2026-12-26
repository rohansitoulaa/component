"use client";

import { useEffect, useState } from "react";
import { call } from "@/lib/smeech";
import type { DemoProps } from "@/registry/define";
import { CallPlayer, type CallLine } from "./call-player";
import type meta from "./meta";

type Props = DemoProps<typeof meta>;

const lines = call.lines.map((line, at): CallLine => ({
  ...line,
  id: `line-${at}`,
}));
/** The same call over and over, for a long one. */
const manyLines = Array.from({ length: 21 }, (_, round) =>
  lines.map((line) => ({
    ...line,
    id: `${round}-${line.id}`,
    start: line.start + round * call.duration,
    end: line.end! + round * call.duration,
  })),
).flat();

const rate = 4000;

/** A quiet hum while somebody speaks, one tone for each. No recording of anybody. */
function hum(spoken: readonly CallLine[], duration: number) {
  const size = duration * rate;
  const file = new DataView(new ArrayBuffer(44 + size));
  const write = (at: number, text: string) =>
    [...text].forEach((each, index) =>
      file.setUint8(at + index, each.charCodeAt(0)),
    );
  write(0, "RIFF");
  file.setUint32(4, 36 + size, true);
  write(8, "WAVEfmt ");
  file.setUint32(16, 16, true);
  file.setUint16(20, 1, true); // Not compressed
  file.setUint16(22, 1, true); // One channel
  file.setUint32(24, rate, true);
  file.setUint32(28, rate, true);
  file.setUint16(32, 1, true);
  file.setUint16(34, 8, true); // One byte each
  write(36, "data");
  file.setUint32(40, size, true);
  new Uint8Array(file.buffer, 44).fill(128);
  for (const { start, end, speaker } of spoken) {
    const pitch = speaker === "assistant" ? 196 : 262;
    const last = end! * rate;
    for (let at = start * rate; at < last; at++) {
      const second = at / rate;
      const edge = Math.min(1, (second - start) * 8, (end! - second) * 8);
      // It rises and falls like syllables do.
      const swell = 0.6 + 0.4 * Math.sin(second * 22);
      const wave = Math.sin(second * pitch * 2 * Math.PI);
      file.setUint8(44 + at, 128 + 12 * edge * swell * wave);
    }
  }
  return new Blob([file.buffer], { type: "audio/wav" });
}

export default function Demo({ sound, words, length }: Props) {
  const isLong = length === "an hour";
  const said = isLong ? manyLines : lines;
  const duration = isLong ? 21 * call.duration : call.duration;
  // Nothing loads before Play, so an empty page can stand in for a moment.
  const [src, setSrc] = useState("about:blank");
  useEffect(() => {
    const url = URL.createObjectURL(hum(said, duration));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser can make it
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [said, duration]);

  return (
    <div className="mx-auto max-w-186 px-4 py-8 sm:px-8">
      <CallPlayer
        key={length}
        title={call.title}
        description={call.description}
        src={
          sound === "there"
            ? src
            : sound === "doesn't load"
              ? "data:audio/wav,gone"
              : undefined
        }
        noSoundText={
          sound === "not for you"
            ? "Hattie can listen to recordings."
            : undefined
        }
        duration={duration}
        speakers={call.speakers}
        summary={{
          text: "Something scratches in the front room chimney. No fire since April. Wilf comes on Thursday at 9, and there is a dog.",
          writer: { kind: "assistant" },
        }}
        lines={
          words === "none"
            ? []
            : words === "being written"
              ? said.slice(0, 6)
              : said
        }
        loading={words === "being written"}
      />
    </div>
  );
}
