import { ProgressBar } from "./progress-bar";

export function ImportProgress({
  done,
  total,
  current,
}: {
  done: number;
  /** Null until the file has been counted. */
  total: number | null;
  current?: string;
}) {
  return (
    <ProgressBar
      label={total === null ? "Counting the rows" : "Adding your customers"}
      value={total === null ? undefined : done}
      max={total ?? undefined}
      formatValue={(now, all) => `${now} of ${all}`}
      detail={current}
    />
  );
}
