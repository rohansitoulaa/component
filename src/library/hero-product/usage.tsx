import { HeroProduct } from "./hero-product";

export function LeftnoteHero() {
  return (
    <HeroProduct
      title="Freezer two is acting up again."
      note={{
        author: "Odile",
        time: "23:40",
        body: "It’s at 26°F and climbing. Moved the dough to one.",
        seen: true,
      }}
      notes={[
        {
          id: "boxes",
          title: "Out of small boxes.",
          author: "Odile",
          time: "22:30",
          body: "Used the big ones with paper in them.",
        },
      ]}
      listLabel="Tonight’s notes"
      seenBy={{ name: "Marcus", time: "05:55" }}
      description="Leftnote is where the night shift writes it down and the morning reads it first."
      actions={[{ label: "Start a free month", href: "/start" }]}
    />
  );
}
