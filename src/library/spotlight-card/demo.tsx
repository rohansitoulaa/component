import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SpotlightCard } from "./spotlight-card";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <SpotlightCard
      {...props}
      className="max-w-md"
      title="Every change, one message"
      footer={
        <a
          href="#rehearsals"
          onClick={(event) => event.preventDefault()}
          className="rounded-sm text-sm font-semibold underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          See a rehearsal week
        </a>
      }
    >
      Move Thursday&apos;s rehearsal and all 34 players hear about it once, with
      the new hall and time.
    </SpotlightCard>
  );
}
