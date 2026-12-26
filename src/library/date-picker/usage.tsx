import { DatePicker } from "./date-picker";

export function StayDates() {
  return (
    <DatePicker
      range
      name="arrival"
      endName="departure"
      label="Your stay"
      min="2027-06-08"
      required
    />
  );
}
