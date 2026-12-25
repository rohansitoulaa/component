import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const star =
  "m10 1.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z";

function Rating({ value, label }: { value: number; label: string }) {
  const clip = useId();
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 108 20"
      className="h-5 w-27 shrink-0"
    >
      <clipPath id={clip}>
        <rect width={(value / 5) * 108} height="20" />
      </clipPath>
      {["fill-none stroke-input", "fill-primary stroke-primary"].map(
        (paint, layer) => (
          <g
            key={paint}
            clipPath={layer === 1 ? `url(#${clip})` : undefined}
            className={paint}
            strokeWidth="1.25"
            strokeLinejoin="round"
          >
            {[0, 1, 2, 3, 4].map((position) => (
              <path
                key={position}
                d={star}
                transform={`translate(${position * 22})`}
              />
            ))}
          </g>
        ),
      )}
    </svg>
  );
}

export interface TestimonialCardProps extends Omit<
  ComponentProps<"figure">,
  "children"
> {
  /** What they said, without quote marks. */
  quote: string;
  /** Who said it. */
  name: string;
  /** Their role, company or town. */
  detail?: ReactNode;
  /** Their picture, such as an `<img>`. */
  photo?: ReactNode;
  /** Stars out of five, rounded to a tenth. */
  rating?: number;
  /** What screen readers hear for the stars. Without it, such as "4.5 out of 5 stars". */
  ratingLabel?: string;
}

export function TestimonialCard({
  quote,
  name,
  detail,
  photo,
  rating,
  ratingLabel,
  className,
  ...props
}: TestimonialCardProps) {
  const stars =
    rating === undefined || Number.isNaN(rating)
      ? undefined
      : Math.round(Math.min(Math.max(rating, 0), 5) * 10) / 10;

  return (
    <figure
      {...props}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div className="flex h-full flex-col gap-5 p-6 @md:p-8">
        {stars !== undefined && (
          <Rating
            value={stars}
            label={ratingLabel ?? `${stars} out of 5 stars`}
          />
        )}
        <blockquote
          className={cn(
            "-indent-[0.42em] font-medium text-pretty wrap-anywhere",
            // A long quote reads better small, a short one can speak up.
            quote.length > 220 ? "text-base" : "text-lg @md:text-2xl",
          )}
        >
          “{quote}”
        </blockquote>
        <figcaption className="mt-auto flex items-center gap-3 pt-1">
          {photo && (
            <span className="size-12 shrink-0 overflow-hidden rounded-full bg-muted [&_img]:size-full [&_img]:object-cover">
              {photo}
            </span>
          )}
          <span className="flex min-w-0 flex-col text-sm wrap-anywhere">
            <span className="font-semibold">{name}</span>
            {detail && <span className="text-muted-foreground">{detail}</span>}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
