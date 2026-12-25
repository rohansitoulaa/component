import { KineticText } from "./kinetic-text";

export function CircusPoster({ act }: { act: string }) {
  return (
    <h1 className="text-6xl font-bold">
      <KineticText text={act} movement="spin" order="center" />
    </h1>
  );
}
