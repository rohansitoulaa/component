import {
  useId,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes progress-bar-pass { from { translate: -100% } to { translate: 250% } }
@keyframes progress-bar-fade { 50% { opacity: 0.4 } }
`;

export interface ProgressBarProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** What is being done, such as "Sending 48 photos". */
  label: ReactNode;
  /** How much is done. Leave it out while nobody knows. */
  value?: number | null;
  /** What it counts up to. */
  max?: number;
  /** The words at the end of the first line. Null shows none. */
  formatValue?: ((value: number, max: number) => string) | null;
  /** A line below it, such as the file it is on. */
  detail?: ReactNode;
  /** How thick the bar is. */
  size?: "sm" | "md";
}

export function ProgressBar({
  label,
  value,
  max = 100,
  formatValue = toPercent,
  detail,
  size = "md",
  className,
  ...props
}: ProgressBarProps) {
  const id = useId();
  const most = Number.isFinite(max) && max > 0 ? max : 100;
  const isKnown = typeof value === "number" && Number.isFinite(value);
  const done = isKnown ? Math.min(Math.max(value, 0), most) : 0;
  const text = isKnown ? formatValue?.(done, most) : undefined;

  return (
    <div {...props} className={cn("w-full min-w-0 text-left", className)}>
      <style href="progress-bar" precedence="component">
        {styles}
      </style>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <span id={id} className="min-w-0 font-medium text-pretty wrap-anywhere">
          {label}
        </span>
        {text && (
          <span aria-hidden className="shrink-0 whitespace-nowrap tabular-nums">
            {text}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={most}
        aria-valuenow={isKnown ? done : undefined}
        aria-valuetext={text}
        className={cn(
          "relative overflow-hidden rounded-full bg-secondary [--way:-1] forced-colors:border rtl:[--way:1]",
          size === "sm" ? "h-1.5" : "h-2.5",
        )}
      >
        {/* Moved, not stretched, so its end stays round. */}
        <div
          style={{ "--left": 1 - done / most } as CSSProperties}
          className={cn(
            "absolute inset-0 [translate:calc(var(--left)*var(--way)*100%)] rounded-full bg-primary transition-[translate,opacity] duration-300 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 forced-colors:bg-[Highlight]",
            !isKnown && "opacity-0",
          )}
        />
        {!isKnown && (
          <div className="absolute inset-y-0 left-0 w-2/5 animate-[progress-bar-pass_1.6s_cubic-bezier(0.45,0,0.55,1)_infinite] rounded-full bg-primary motion-reduce:w-full motion-reduce:animate-[progress-bar-fade_2s_ease-in-out_infinite] rtl:[animation-direction:reverse] forced-colors:bg-[Highlight]" />
        )}
      </div>
      {detail && (
        <p className="mt-2 text-sm text-pretty wrap-anywhere text-muted-foreground">
          {detail}
        </p>
      )}
    </div>
  );
}

/** Rounded down, so it only says 100% when it is. */
function toPercent(value: number, max: number) {
  return `${Math.floor((value / max) * 100)}%`;
}
