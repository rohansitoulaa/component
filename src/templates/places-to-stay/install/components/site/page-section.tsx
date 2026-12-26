import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** The edges that the sections of the library have, for what is only here. */
export function PageSection({
  className,
  children,
  ...props
}: ComponentProps<"section">) {
  return (
    <section
      {...props}
      className={cn("px-4 py-12 md:px-8 md:py-16 xl:px-20", className)}
    >
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </section>
  );
}

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      {...props}
      className={cn(
        "text-4xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-5xl xl:text-6xl",
        className,
      )}
    />
  );
}

/** A link in a sentence. */
export const textLink =
  "rounded-sm font-semibold underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
