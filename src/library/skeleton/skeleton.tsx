import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes skeleton-breathe { 50% { opacity: 0.5 } }
`;
const breathe =
  "motion-safe:animate-[skeleton-breathe_1.8s_ease-in-out_infinite]";

export interface SkeletonProps extends Omit<
  ComponentProps<"span">,
  "children"
> {
  /** What comes, or something of the same length until it is there. It gives the grey shape its exact size. */
  children?: ReactNode;
  /** Shows the grey shape. Turn it off and the content fades in, in the same place. */
  loading?: boolean;
  /** Text gets a grey bar per line. A block is covered as a whole: a picture, a button, a chart. */
  shape?: "text" | "block" | "circle";
  /** Without children: how many lines of text to stand in for. */
  lines?: number;
  /** Read out while it loads. Give it to one of the shapes, not to all. */
  label?: string;
  /** Size and corners. Without children, this is where the size comes from. */
  className?: string;
}

export function Skeleton({
  children,
  loading = true,
  shape,
  lines,
  label,
  className,
  style,
  ...props
}: SkeletonProps) {
  const hasContent = children !== undefined && children !== null;
  const kind = shape ?? (hasContent ? "text" : "block");
  const sheet = (
    <style href="skeleton" precedence="component">
      {styles}
    </style>
  );
  const status = label !== undefined && (
    <span role="status" className="sr-only">
      {loading && label}
    </span>
  );

  if (!hasContent) {
    if (!loading) return status || null;
    const count = Math.max(1, Math.floor(lines ?? 1));
    return (
      <>
        {sheet}
        {status}
        {lines === undefined ? (
          <span
            {...props}
            aria-hidden
            style={style}
            className={cn(
              "block bg-secondary forced-colors:border",
              kind === "text" && "h-lh rounded-md",
              kind === "block" && "rounded-lg",
              kind === "circle" && "aspect-square shrink-0 rounded-full",
              breathe,
              className,
            )}
          />
        ) : (
          // As tall as that many lines of the text around it.
          <span
            {...props}
            aria-hidden
            style={style}
            className={cn("block", breathe, className)}
          >
            {Array.from({ length: count }, (_, index) => (
              <span key={index} className="flex h-lh items-center">
                <span
                  style={
                    {
                      "--part": getPart(index, count),
                    } as CSSProperties
                  }
                  className="block h-[0.8em] w-(--part) rounded-md bg-secondary forced-colors:border"
                />
              </span>
            ))}
          </span>
        )}
      </>
    );
  }

  if (kind === "text") {
    return (
      <>
        {sheet}
        {status}
        {/* It wraps like the text it holds, so it is as large as that text. */}
        <span
          {...props}
          aria-hidden={loading || undefined}
          inert={loading}
          style={style}
          className={cn(
            "rounded-md box-decoration-clone transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
            loading &&
              "bg-secondary text-transparent select-none **:text-transparent forced-colors:opacity-0",
            loading && breathe,
            className,
          )}
        >
          {children}
        </span>
      </>
    );
  }

  return (
    <>
      {sheet}
      {status}
      <span
        {...props}
        style={style}
        className={cn(
          "relative block",
          kind === "circle" ? "w-fit shrink-0 rounded-full" : "rounded-lg",
          className,
        )}
      >
        <span
          aria-hidden={loading || undefined}
          inert={loading}
          className={cn(
            "block transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
            loading && "opacity-0 select-none",
          )}
        >
          {children}
        </span>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
            !loading && "opacity-0",
          )}
        >
          <span
            className={cn(
              "block size-full rounded-[inherit] bg-secondary forced-colors:border",
              loading && breathe,
            )}
          />
        </span>
      </span>
    </>
  );
}

/** Lines of text are never equally long, and the last one is the shortest. */
function getPart(index: number, count: number) {
  if (index === count - 1 && count > 1) return "62%";
  return ["100%", "94%", "98%"][index % 3];
}
