import { Button } from "@/library/button/button";
import { IconButton } from "@/library/icon-button/icon-button";
import { AnimatedIcon } from "./animated-icon";

export function Letters({ remove, send }: Record<string, () => void>) {
  return (
    <>
      <h2>
        <AnimatedIcon name="mail" /> Letters
      </h2>
      <IconButton label="Delete letter" onClick={remove}>
        <AnimatedIcon name="trash" />
      </IconButton>
      <Button onClick={send}>
        <AnimatedIcon name="send" accent="currentColor" />
        Send
      </Button>
    </>
  );
}
