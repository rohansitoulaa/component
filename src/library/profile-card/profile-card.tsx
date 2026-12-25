"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const spring = { type: "spring", bounce: 0.15, duration: 0.5 } as const;

/** Only the characters that change roll, up when it grows and down when not. */
function RollingCount({ text, up }: { text: string; up: boolean }) {
  const reducedMotion = useReducedMotion();
  const characters = [...text];

  return (
    <span className="inline-flex select-none tabular-nums">
      {characters.map((character, index) => (
        <span
          // Counted from the end, so the ones stay the ones.
          key={characters.length - index}
          className="relative inline-block overflow-hidden"
        >
          <AnimatePresence mode="popLayout" initial={false} custom={up}>
            <motion.span
              key={character}
              className="inline-block motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0"
              custom={up}
              variants={{
                enter: (rise: boolean) => ({ y: rise ? "100%" : "-100%" }),
                leave: (rise: boolean) => ({ y: rise ? "-100%" : "100%" }),
              }}
              initial="enter"
              animate={{ y: 0 }}
              exit="leave"
              transition={reducedMotion ? { duration: 0 } : spring}
            >
              {character}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/** Slides open to the width of its content, or shut. */
function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.span
      className="inline-flex overflow-hidden whitespace-pre"
      initial={false}
      animate={{ width: open ? "auto" : 0, opacity: open ? 1 : 0 }}
      transition={
        reducedMotion ? { duration: 0, opacity: { duration: 0.15 } } : spring
      }
    >
      {children}
    </motion.span>
  );
}

/** How many letters two labels share at the start: Follow and Following, 6. */
function sharedStart(a: string, b: string) {
  let length = 0;
  while (length < a.length && a[length] === b[length]) length++;
  return length;
}

const photoSizes = {
  sm: "size-16 text-xl @md:size-24 @md:text-3xl",
  md: "size-24 text-3xl @md:size-36 @md:text-4xl",
  lg: "size-32 text-4xl @md:size-48 @md:text-5xl",
};

export interface ProfileCardProps extends Omit<
  ComponentProps<"article">,
  "children"
> {
  /** The person's name. */
  name: string;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Their role, or a short line about them. */
  jobTitle?: ReactNode;
  /** Their picture, such as an `<img>`. Without one, their initials show. */
  photo?: ReactNode;
  /** Followers without this person. Their own follow is added on top. */
  followers?: number;
  /** The word under the follower count. Pass a function when it depends on the count. */
  followersLabel?: string | ((count: number) => string);
  /** More numbers beside the followers. */
  stats?: readonly { label: string; value: ReactNode }[];
  /** Followed or not, when the parent keeps the state. */
  following?: boolean;
  /** The starting state, when the card keeps its own. */
  defaultFollowing?: boolean;
  /** Called with the new state. */
  onFollowingChange?: (following: boolean) => void;
  /** The button before following. */
  followLabel?: string;
  /** The button while following. */
  followingLabel?: string;
  /** The language numbers are written for. */
  locale?: string;
  /** Start puts the photo beside the text when there is room. Center stacks everything. */
  align?: "start" | "center";
  /** How large the photo is. */
  photoSize?: "sm" | "md" | "lg";
}

export function ProfileCard({
  name,
  headingLevel = 3,
  jobTitle,
  photo,
  followers,
  followersLabel = (count) => (count === 1 ? "Follower" : "Followers"),
  stats = [],
  following,
  defaultFollowing = false,
  onFollowingChange,
  followLabel = "Follow",
  followingLabel = "Following",
  locale = "en",
  align = "start",
  photoSize = "md",
  className,
  ...props
}: ProfileCardProps) {
  const Heading = `h${headingLevel}` as const;
  const [ownFollowing, setOwnFollowing] = useState(defaultFollowing);
  const centered = align === "center";
  const on = following ?? ownFollowing;
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1)! : ""]
    .map((word) => [...word][0] ?? "")
    .join("")
    .toLocaleUpperCase(locale);
  const shared = sharedStart(followLabel, followingLabel);
  const count = (followers ?? 0) + (on ? 1 : 0);
  const total = new Intl.NumberFormat(locale).format(count);
  // Which way the number last went, whoever changed it.
  const [last, setLast] = useState({ count, up: true });
  if (last.count !== count) setLast({ count, up: count > last.count });

  return (
    <article
      {...props}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-full flex-col gap-5 p-5 @md:p-6",
          centered ? "items-center text-center" : "@md:flex-row @md:gap-6",
        )}
      >
        <div
          className={cn(
            "grid shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-foreground [&_img]:size-full [&_img]:object-cover",
            photoSizes[photoSize],
          )}
        >
          {photo ?? <span aria-hidden>{initials}</span>}
        </div>

        <div
          className={cn(
            "flex min-w-0 grow flex-col gap-5",
            centered && "w-full",
          )}
        >
          <div className="flex flex-col gap-1">
            <Heading className="text-2xl font-semibold text-balance wrap-anywhere">
              {name}
            </Heading>
            {jobTitle && (
              <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                {jobTitle}
              </p>
            )}
          </div>

          {(followers !== undefined || stats.length > 0) && (
            <dl
              className={cn(
                "flex flex-wrap gap-x-6 gap-y-3",
                centered && "justify-center",
              )}
            >
              {followers !== undefined && (
                <div className="flex flex-col-reverse">
                  <dt className="text-sm text-muted-foreground">
                    {typeof followersLabel === "string"
                      ? followersLabel
                      : followersLabel(count)}
                  </dt>
                  <dd className="relative text-lg font-semibold">
                    {/* The real count, for reading and copying. */}
                    <span className="absolute inset-0 z-10 whitespace-nowrap text-transparent tabular-nums forced-colors:opacity-0">
                      {total}
                    </span>
                    <span aria-hidden>
                      <RollingCount text={total} up={last.up} />
                    </span>
                  </dd>
                </div>
              )}
              {stats.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-semibold tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <button
            type="button"
            aria-pressed={on}
            onClick={() => {
              setOwnFollowing(!on);
              onFollowingChange?.(!on);
            }}
            className={cn(
              "mt-auto inline-flex min-h-10 cursor-pointer items-center rounded-full border px-5 text-sm font-semibold transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-[background-color,border-color,color] motion-reduce:duration-150",
              centered ? "self-center" : "self-start",
              on
                ? "border-input bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground"
                : "border-primary bg-primary text-primary-foreground hover:bg-primary/85",
            )}
          >
            <span className="sr-only">
              {followLabel} {name}
            </span>
            <span aria-hidden className="inline-flex items-center">
              <Fold open={on}>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="mr-2 size-4 shrink-0"
                >
                  <path
                    d="m3 8.5 3.5 3.5L13 4.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Fold>
              <span className="whitespace-pre">
                {followLabel.slice(0, shared)}
              </span>
              <Fold open={!on}>{followLabel.slice(shared)}</Fold>
              <Fold open={on}>{followingLabel.slice(shared)}</Fold>
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
