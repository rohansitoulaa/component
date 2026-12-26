import type { DemoProps } from "@/registry/define";
import { DatePicker } from "./date-picker";
import type meta from "./meta";

/** Mondays, when nobody is at the desk. */
const isMonday = (day: string) => new Date(day).getUTCDay() === 1;

export default function Demo({ range, ...props }: DemoProps<typeof meta>) {
  return (
    <DatePicker
      {...props}
      // The two kinds start over, and don't share what was picked.
      key={String(range)}
      range={range}
      label={range ? "Arrive" : "Arrival"}
      endLabel="Leave"
      aria-label={range ? "Your stay" : undefined}
      minNights={2}
      maxNights={14}
      hint="The hotel is closed on Mondays."
      today="2027-06-08"
      min="2027-06-08"
      max="2028-05-31"
      isClosed={isMonday}
      defaultValue="2027-06-18"
      defaultEndValue={range ? "2027-06-22" : undefined}
      className={range ? "max-w-sm" : "max-w-xs"}
    />
  );
}
