"use client";

import { motion, type useAnimation } from "motion/react";
import {
  createElement,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  type ComponentProps,
  type ElementType,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { withStroke, type Drawing, type DrawingPart } from "./drawing";
import { useOnePass, usePlayFromHost } from "./one-pass";

export type IconHandle = {
  /** Plays once. Does nothing while it plays or with reduced motion. */
  play: () => void;
};

export interface IconPlayerProps extends Omit<ComponentProps<"svg">, "ref"> {
  drawing: Drawing;
  /** Width and height. Classes such as size-5 win over it. */
  size?: number | string;
  /** The line width. Without it, the icon's own. */
  strokeWidth?: number;
  /** Says what the icon means. Without it, screen readers skip the icon. */
  label?: string;
  /** Off, it only plays when told to through `playRef`. */
  listens?: boolean;
  playRef?: Ref<IconHandle>;
}

const motionTags = motion as unknown as Record<string, ElementType>;

function renderParts(
  parts: readonly (DrawingPart | string)[],
  controls: ReturnType<typeof useAnimation>,
  id: string,
  isLed = false,
): ReactNode[] {
  return parts.map((part, index) => {
    if (typeof part === "string") return part;
    const { tag, attrs = {}, style, variants, transition, children } = part;
    const ownIds = Object.fromEntries(
      Object.entries(attrs).map(([name, value]) => [
        name,
        name === "id"
          ? `${id}-${value}`
          : String(value).replace(/^url\(#(.+)\)$/, `url(#${id}-$1)`),
      ]),
    );
    return createElement(
      variants ? motionTags[tag] : tag,
      {
        key: index,
        ...ownIds,
        ...(variants && { style, variants, transition }),
        // The parts inside a moving part take their pose from it.
        ...(variants && !isLed && { initial: "normal", animate: controls }),
      },
      ...(children
        ? renderParts(children, controls, id, isLed || Boolean(variants))
        : []),
    );
  });
}

function Listener({
  icon,
  play,
}: {
  icon: RefObject<SVGSVGElement | null>;
  play: () => void;
}) {
  usePlayFromHost(icon, play);
  return null;
}

function Player({
  drawing,
  size = 24,
  strokeWidth,
  label,
  listens = true,
  playRef,
  ...props
}: IconPlayerProps) {
  const icon = useRef<SVGSVGElement>(null);
  const id = useId();
  const { controls, play } = useOnePass(drawing.steps);
  useImperativeHandle(playRef, () => ({ play }), [play]);
  const { svg, overflow, children } = useMemo(
    () => withStroke(drawing, strokeWidth),
    [drawing, strokeWidth],
  );

  return (
    <svg
      ref={icon}
      {...svg}
      overflow={overflow && "visible"}
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      {renderParts(children, controls, id)}
      {listens && <Listener icon={icon} play={play} />}
    </svg>
  );
}

/** Shows an icon from its data and plays it as the copied file does. */
export function IconPlayer(props: IconPlayerProps) {
  // Another icon starts afresh, instead of taking over a half-played pass.
  return <Player key={props.drawing.id} {...props} />;
}
