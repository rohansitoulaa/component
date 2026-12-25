import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends Omit<ComponentProps<"div">, "title"> {
  /** A picture for the top edge, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** The heading. */
  title?: ReactNode;
  /** A quieter line under the title. */
  description?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Your own header, in place of the title and description. */
  header?: ReactNode;
  /** The body. */
  children?: ReactNode;
  /** Buttons or details along the bottom edge. */
  footer?: ReactNode;
  /** Rises on hover and keyboard focus. Use it when the card leads somewhere. */
  lift?: boolean;
}

export function Card({
  image,
  title,
  description,
  headingLevel = 3,
  header,
  children,
  footer,
  lift = false,
  className,
  ...props
}: CardProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div
      {...props}
      className={cn(
        "@container flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        lift &&
          "transition-[translate,box-shadow,border-color] duration-(--duration) ease-(--ease) focus-within:-translate-y-1 focus-within:border-input focus-within:shadow-[0_18px_32px_-16px_oklch(from_var(--foreground)_0.2_0.02_h/0.35)] hover:-translate-y-1 hover:border-input hover:shadow-[0_18px_32px_-16px_oklch(from_var(--foreground)_0.2_0.02_h/0.35)] motion-reduce:translate-y-0! motion-reduce:transition-none",
        className,
      )}
    >
      {image && (
        <div className="aspect-video shrink-0 overflow-hidden bg-muted [&_img]:size-full [&_img]:object-cover">
          {image}
        </div>
      )}
      <div className="flex grow flex-col gap-4 p-5 @md:p-6">
        {header ??
          ((title || description) && (
            <div className="flex flex-col gap-1">
              {title && (
                <Heading className="text-xl font-semibold text-balance wrap-anywhere">
                  {title}
                </Heading>
              )}
              {description && (
                <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          ))}
        {children && (
          <div className="text-base text-pretty wrap-anywhere">{children}</div>
        )}
        {footer && (
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
