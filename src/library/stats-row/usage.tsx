import { StatsRow } from "./stats-row";

export function NightFigures({
  notes,
  broken,
}: {
  notes: { count: number; change: number; perNight: number[] };
  broken: { count: number; change: number };
}) {
  return (
    <StatsRow
      title="Nights at Alder Street"
      period="The last seven nights"
      changeLabel="on the week before"
      items={[
        {
          title: "Notes left at night",
          value: notes.count,
          change: notes.change,
          data: notes.perNight,
        },
        {
          title: "Still broken",
          value: broken.count,
          change: broken.change,
          goodWhen: "down",
        },
      ]}
    />
  );
}
