import { StayCost, type StayCostLine } from "./stay-cost";

export function Cost({
  lines,
  total,
}: {
  lines: StayCostLine[];
  total: number;
}) {
  return (
    <StayCost
      title="Fri 11 to Mon 14 June, four of you"
      lines={lines}
      total={total}
      action={{ label: "Ask for these nights", href: "/ask" }}
      note="Nothing is booked and nothing is paid before we write back."
    />
  );
}
