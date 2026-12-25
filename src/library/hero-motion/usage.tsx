import { HeroMotion } from "./hero-motion";

const note = <p>Freezer two is acting up again. Moved the dough to one.</p>;

export function LeftnoteHero() {
  return (
    <HeroMotion
      title="Written at 23:40. Read at 05:55."
      description="The night shift writes it down. The morning reads it before the lights are on."
      actions={[{ label: "Start a free month", href: "/start" }]}
      scenes={[
        { label: "Night", time: "23:40", content: note },
        {
          label: "Morning",
          time: "05:55",
          content: (
            <>
              {note}
              <p className="mt-6">Read it on the bus. Reyes comes at seven.</p>
            </>
          ),
        },
      ]}
    />
  );
}
