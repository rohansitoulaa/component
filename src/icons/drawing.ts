import type { TargetAndTransition, Transition } from "motion/react";

type Value = string | number;

/** One svg element. It moves when it has variants. */
export type DrawingPart = {
  tag: string;
  /** Written the way React writes them: strokeWidth, not stroke-width. */
  attrs?: Record<string, Value>;
  /**
   * The point it turns around: its own middle, or with a box the middle of the
   * drawing, unless an origin says otherwise.
   */
  style?: { originX?: string; originY?: string; transformBox?: "view-box" };
  /**
   * The poses it takes, by name. "normal" is the resting drawing and holds
   * every value that another pose changes.
   */
  variants?: { normal: TargetAndTransition } & Record<
    string,
    TargetAndTransition
  >;
  /** The timing of poses that don't bring their own. */
  transition?: Transition;
  children?: (DrawingPart | string)[];
};

/**
 * The poses to go through, one after the other. A pair goes on after that many
 * seconds, while the pose may still be moving.
 */
export type Steps = readonly (string | readonly [string, number])[];

/** An icon as data: what it looks like and how it moves, once and back. */
export type Drawing = {
  id: string;
  svg: {
    viewBox: string;
    fill: string;
    stroke: string;
    strokeWidth: string;
    strokeLinecap: "round" | "butt" | "square";
    strokeLinejoin: "round" | "miter" | "bevel";
  };
  /** Something moves past the edge and must stay visible there. */
  overflow?: true;
  /** Left out when it is only "animate". The way back to "normal" isn't one. */
  steps?: Steps;
  children: (DrawingPart | string)[];
};

/** The line widths someone may choose. */
export const strokeRange = { min: 1, max: 3, step: 0.25 };

/** Whether an icon has lines, so a line width means something. */
export function hasStroke({ svg }: Drawing) {
  return svg.stroke !== "none";
}

export function getStroke({ svg }: Drawing) {
  return Number(svg.strokeWidth);
}

export function scaleStroke(width: number | string, ratio: number) {
  return Number((Number(width) * ratio).toFixed(3));
}

/**
 * The same drawing with another line width. Parts drawn thinner or thicker
 * than the rest keep that difference.
 */
export function withStroke(drawing: Drawing, width?: number): Drawing {
  if (width === undefined || !hasStroke(drawing)) return drawing;
  const ratio = width / getStroke(drawing);
  if (ratio === 1) return drawing;

  function scale(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(scale);
    return scaleStroke(value as Value, ratio);
  }
  function scaleIn<T extends object>(values: T): T {
    if (!("strokeWidth" in values)) return values;
    return { ...values, strokeWidth: scale(values.strokeWidth) };
  }
  function visit(part: DrawingPart | string): DrawingPart | string {
    if (typeof part === "string") return part;
    const { attrs, variants, children } = part;
    return {
      ...part,
      ...(attrs && { attrs: scaleIn(attrs) }),
      ...(variants && {
        variants: Object.fromEntries(
          Object.entries(variants).map(([name, pose]) => [name, scaleIn(pose)]),
        ) as DrawingPart["variants"],
      }),
      ...(children && { children: children.map(visit) }),
    };
  }
  return {
    ...drawing,
    svg: { ...drawing.svg, strokeWidth: String(width) },
    children: drawing.children.map(visit),
  };
}
