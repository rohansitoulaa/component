"use client";

import {
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "[--avatar:2rem] text-xs",
  md: "[--avatar:2.5rem] text-sm",
  lg: "[--avatar:3.5rem] text-lg",
  xl: "[--avatar:5rem] text-2xl",
};

export interface AvatarProps extends Omit<ComponentProps<"span">, "children"> {
  /** Whose it is. Screen readers hear it, and the initials come from it. */
  name: string;
  /** The address of the picture. Without one, or when it fails, the initials show. */
  src?: string | null;
  /** How large it is. */
  size?: "sm" | "md" | "lg" | "xl";
  /** A circle for people. A square, with the corners of the theme, for teams and companies. */
  shape?: "circle" | "square";
}

export function Avatar({
  name,
  src,
  size = "md",
  shape = "circle",
  className,
  ...props
}: AvatarProps) {
  /** The picture that is there, so another one starts from the initials again. */
  const [loaded, setLoaded] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const isThere = !!src && loaded === src;

  return (
    <span
      role="img"
      aria-label={name}
      {...props}
      className={cn(
        "relative inline-grid size-(--avatar) shrink-0 place-items-center overflow-hidden bg-secondary align-middle leading-none font-semibold text-secondary-foreground select-none forced-colors:border",
        shape === "circle" ? "rounded-full" : "rounded-lg",
        sizes[size],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "transition-opacity duration-150",
          isThere && "opacity-0",
        )}
      >
        {getInitials(name) || <Person />}
      </span>
      {src && (
        // Any address works, and without a loader to set up.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={(image) => {
            // It may have come, or failed, before React was there.
            if (!image?.complete || !image.currentSrc) return;
            if (image.naturalWidth > 0) setLoaded(src);
            else setFailed(src);
          }}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(src)}
          onError={() => setFailed(src)}
          className={cn(
            "absolute inset-0 size-full object-cover",
            failed === src && "invisible",
          )}
        />
      )}
    </span>
  );
}

export type AvatarPerson = { name: string; src?: string | null };

export interface AvatarGroupProps extends Omit<
  ComponentProps<"ul">,
  "children"
> {
  /** The people, most important first. */
  people: readonly AvatarPerson[];
  /** How many show before the rest becomes a number. */
  max?: number;
  /** How many there are, when `people` holds only the first of them. */
  total?: number;
  size?: AvatarProps["size"];
  /** The words for the number at the end. */
  moreLabel?: (count: number) => string;
}

/** Overlapping, with a gap cut out of each, so it fits on any background. */
export function AvatarGroup({
  people,
  max = 4,
  total = people.length,
  size = "md",
  moreLabel = (count) => `${count} more`,
  className,
  ...props
}: AvatarGroupProps) {
  const count = Math.max(total, people.length);
  // A "+1" takes the room of the one it hides.
  const shown = people.slice(0, count - max === 1 ? max + 1 : Math.max(0, max));
  const rest = count - shown.length;
  if (count === 0) return null;

  return (
    <ul
      {...props}
      className={cn("flex w-fit items-center", sizes[size], className)}
    >
      {shown.map((person, index) => (
        <Place key={index}>
          <Avatar name={person.name} src={person.src} size={size} />
        </Place>
      ))}
      {rest > 0 && (
        <Place>
          <span className="inline-flex h-(--avatar) min-w-(--avatar) items-center justify-center rounded-full bg-secondary px-[0.6em] leading-none font-semibold whitespace-nowrap text-secondary-foreground tabular-nums forced-colors:border">
            <span aria-hidden>+{rest.toLocaleString("en")}</span>
            <span className="sr-only">{moreLabel(rest)}</span>
          </span>
        </Place>
      )}
    </ul>
  );
}

function Place({ children }: { children: ReactNode }) {
  return (
    <li
      style={
        {
          "--over": "calc(var(--avatar) * 0.22)",
          "--cut":
            "radial-gradient(circle calc(var(--avatar) / 2 + 2px) at var(--at) 50%, transparent 97%, #000)",
        } as CSSProperties
      }
      className="flex [--at:calc(100%+var(--avatar)/2-var(--over))] not-first:-ms-(--over) not-last:[mask-image:var(--cut)] rtl:[--at:calc(var(--over)-var(--avatar)/2)]"
    >
      {children}
    </li>
  );
}

function Person() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-[1.6em]">
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4 20.5c.6-4.2 3.8-6.5 8-6.5s7.4 2.3 8 6.5Z" />
    </svg>
  );
}

/** Not part of a name that people go by. */
const suffixes = /^(jr|sr|ii|iii|iv|phd|md)\.?$/i;

/** The first letters of the first and the last word. A letter can be more than
    one character, and an emoji isn't one. */
function getInitials(name: string) {
  const all = name
    .replace(/\(.*?\)/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+/u, ""))
    .filter(Boolean);
  const kept = all.filter((word, at) => at === 0 || !suffixes.test(word));
  const ends = kept.length > 1 ? [kept[0], kept[kept.length - 1]] : kept;
  const letters = new Intl.Segmenter("en");
  return ends
    .map((word) => [...letters.segment(word)][0]?.segment ?? "")
    .join("")
    .toLocaleUpperCase("en");
}
