"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import type { ComponentProps, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

const follow = { type: "spring", stiffness: 220, damping: 24 } as const;
const settle = { type: "spring", stiffness: 160, damping: 16 } as const;

/** A round glow with its middle on the corner, so moving it needs no repaint. */
const light =
  "pointer-events-none absolute -top-64 -left-64 size-128 bg-[radial-gradient(closest-side,white,transparent)]";

export interface TiltCardProps extends Omit<ComponentProps<"div">, "title"> {
  /** The picture at the back, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** A see-through picture that floats in front of the image. */
  foreground?: ReactNode;
  /** The heading. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The text under the title. */
  children?: ReactNode;
  /** Details or a button along the bottom. */
  footer?: ReactNode;
  /** The steepest angle, reached at the edges, in degrees. */
  maxTilt?: number;
  /** How far the front layer comes forward, in pixels. */
  depth?: number;
  /** A soft light under the pointer. */
  glare?: boolean;
}

export function TiltCard({
  image,
  foreground,
  title,
  headingLevel = 3,
  children,
  footer,
  maxTilt = 10,
  depth = 50,
  glare = true,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltCardProps) {
  const Heading = `h${headingLevel}` as const;
  const reducedMotion = useReducedMotion();
  // Where the pointer is, from -0.5 to 0.5. The tilt and the light share it.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const rotateX = useTransform(pointerY, (value) => value * -2 * maxTilt);
  const rotateY = useTransform(pointerX, (value) => value * 2 * maxTilt);
  const lightX = useTransform(() => (pointerX.get() + 0.5) * width.get());
  const lightY = useTransform(() => (pointerY.get() + 0.5) * height.get());
  // 0 is flat, 1 has every layer at its full distance.
  const raised = useMotionValue(0);
  const front = useTransform(raised, (value) => value * depth);
  const middle = useTransform(raised, (value) => value * depth * 0.35);
  const strongLight = useTransform(raised, (value) => value * 0.35);
  const softLight = useTransform(raised, (value) => value * 0.07);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    width.set(box.width);
    height.set(box.height);
    animate(pointerX, (event.clientX - box.left) / box.width - 0.5, follow);
    animate(pointerY, (event.clientY - box.top) / box.height - 0.5, follow);
    animate(raised, 1, follow);
  }

  function flatten() {
    animate(pointerX, 0, settle);
    animate(pointerY, 0, settle);
    animate(raised, 0, { duration: 0.4, ease: "easeOut" });
  }

  return (
    // This box stays still, so the edges don't slip away from the pointer.
    <div
      {...props}
      style={{ perspective: 900, ...style }}
      onPointerMove={(event) => {
        tilt(event);
        onPointerMove?.(event);
      }}
      onPointerLeave={(event) => {
        flatten();
        onPointerLeave?.(event);
      }}
      className={cn("@container w-full min-w-0", className)}
    >
      <motion.div
        style={{ rotateX, rotateY }}
        className="relative flex h-full flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-base transform-3d"
      >
        {image && (
          <div className="relative aspect-4/3 shrink-0 transform-3d">
            <div className="absolute inset-0 overflow-hidden rounded-t-[calc(var(--radius)*1.8-1px)] bg-muted [&_img]:size-full [&_img]:object-cover">
              {image}
              {glare && (
                <motion.div
                  aria-hidden
                  style={{ x: lightX, y: lightY, opacity: strongLight }}
                  className={light}
                />
              )}
            </div>
            {foreground && (
              <motion.div
                style={{ z: front }}
                className="pointer-events-none absolute inset-0 [&_img]:size-full [&_img]:object-cover"
              >
                {foreground}
              </motion.div>
            )}
          </div>
        )}
        {/* Under the text, so the light never washes it out. */}
        {glare && !image && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <motion.div
              aria-hidden
              style={{ x: lightX, y: lightY, opacity: softLight }}
              className={light}
            />
          </div>
        )}
        <motion.div
          style={{ z: middle }}
          className="flex grow flex-col gap-4 p-5 @md:p-6"
        >
          <div className="flex flex-col gap-1">
            <Heading className="text-xl font-semibold text-balance wrap-anywhere">
              {title}
            </Heading>
            {children && (
              <div className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                {children}
              </div>
            )}
          </div>
          {footer && (
            <div className="mt-auto flex flex-wrap items-center gap-3 text-sm">
              {footer}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
