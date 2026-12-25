import { ToggleButton } from "./toggle-button";

export default function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <ToggleButton defaultPressed>Vegetarian</ToggleButton>
      <ToggleButton>Gluten free</ToggleButton>
      <ToggleButton>Open now</ToggleButton>
    </div>
  );
}
