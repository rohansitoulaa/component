import { CountUp } from "./count-up";

export function RoomPrice({ total }: { total: number }) {
  return (
    <p className="text-lg">
      Three nights by the harbour come to{" "}
      <CountUp
        value={total}
        format={{ style: "currency", currency: "EUR" }}
        className="font-semibold"
      />
    </p>
  );
}
