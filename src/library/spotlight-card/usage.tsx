import { SpotlightCard } from "./spotlight-card";

export function Features() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SpotlightCard title="Every change, one message">
        Move Thursday&apos;s rehearsal and all 34 players hear about it once.
      </SpotlightCard>
      <SpotlightCard
        title="Sheet music that stays put"
        footer={<a href="/library">Open the library</a>}
      >
        Parts are filed by piece and by chair.
      </SpotlightCard>
    </div>
  );
}
