import { DatePicker } from "./date-picker";

export function StayDates() {
  return (
    <DatePicker
      range
      name="arrival"
      endName="departure"
      label="Arrive"
      endLabel="Leave"
      aria-label="Your stay"
      minNights={2}
      min="2027-06-08"
      required
    />
  );
}
