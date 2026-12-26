import { texts } from "../../lib/texts";

/** Says that something is missing here. What it is, only the log knows. */
export function Unshown({
  count = 0,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  if (count === 0) return null;
  return (
    <p className={`text-muted-foreground ${className}`}>
      {texts.frame.getUnshown(count)}
    </p>
  );
}
