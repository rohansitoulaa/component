import { StaySearch } from "./stay-search";

export function FindAHouse({ today }: { today: string }) {
  return (
    <StaySearch action="/" minDate={today} maxPeople={12} maxDogs={2} folded>
      <input type="hidden" name="area" value="varn" />
    </StaySearch>
  );
}
