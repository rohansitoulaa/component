import { ImpactShake } from "./impact-shake";

export function FinalScore({ score }: { score: number }) {
  return (
    <ImpactShake replay={score} strength={1.5}>
      <p className="p-8 text-7xl font-bold">{score}</p>
    </ImpactShake>
  );
}
