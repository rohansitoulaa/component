"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Toast, toast } from "./toast";

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time));

export default function Demo(props: DemoProps<typeof meta>) {
  const [letters, setLetters] = useState(4);

  return (
    <>
      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="outline"
            disabled={letters === 0}
            onClick={() => {
              setLetters((count) => count - 1);
              toast("Letter archived", {
                action: {
                  label: "Undo",
                  onClick: () => setLetters((count) => count + 1),
                },
              });
            }}
          >
            Archive
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.promise(wait(1400), {
                loading: "Saving your reply",
                success: "Reply saved",
                error: "Your reply isn’t saved",
              })
            }
          >
            Save
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error("Not sent, you’re offline", {
                description: "It’s in your drafts.",
              })
            }
          >
            Send
          </Button>
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">
          {letters === 0
            ? "No letters left"
            : `${letters} ${letters === 1 ? "letter" : "letters"} from Grandpa`}
        </p>
      </div>
      <Toast {...props} />
    </>
  );
}
