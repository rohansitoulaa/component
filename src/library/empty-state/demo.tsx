import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { EmptyState } from "./empty-state";
import type meta from "./meta";

/** A pot on a windowsill, with the plant still to come. */
function Pot() {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 88h104M42 52h36M45 52l5 36h20l5-36" />
      <path
        d="M60 52V26m0 12c-10 0-16-6-16-15 9 0 16 5 16 15Zm0-8c0-10 6-15 15-15 0 9-5 15-15 15Z"
        strokeDasharray="1 5"
      />
    </svg>
  );
}

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <EmptyState
      {...props}
      className="max-w-lg"
      picture={<Pot />}
      title="Add the plant you forget most"
      description="Say where it stands. The first reminder comes when it gets thirsty."
      action={<Button>Add a plant</Button>}
    />
  );
}
