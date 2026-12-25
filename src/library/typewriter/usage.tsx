import { Typewriter } from "./typewriter";

export function TodaysMenu() {
  return (
    <h1 className="text-4xl font-bold">
      <Typewriter
        text={["Fresh bread at seven", "Soup at noon", "Candles lit by eight"]}
      />
    </h1>
  );
}
