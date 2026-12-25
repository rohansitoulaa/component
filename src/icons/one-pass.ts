"use client";

/* The motion of every icon. Copied files hold this same text, from the first
   comment below to the end, so what plays here is what people get. */

import { useAnimation } from "motion/react";
import { useCallback, useEffect, useRef, type RefObject } from "react";

/** What an icon belongs to when it sits inside one. */
const hosts =
  "button, a, summary, [role=button], [role=link], [role=menuitem], [role=tab]";
const off = ":disabled, [aria-disabled=true]";
const reducedMotion = "(prefers-reduced-motion: reduce)";

type Steps = readonly (string | readonly [pose: string, seconds: number])[];
/** Poses to go through. A pair goes on after that many seconds. */
const oneStep: Steps = ["animate"];

/**
 * Motion never reports the end of a pose when the next one took over a value
 * that still moved. So only the last pose is waited for. "normal" takes over
 * whatever is left of the others.
 */
export async function playSteps(
  controls: Pick<ReturnType<typeof useAnimation>, "start">,
  steps: Steps,
  isPlaying: () => boolean,
) {
  let move: Promise<unknown> | undefined;
  for (const step of steps) {
    const [pose, seconds] = typeof step === "string" ? [step] : step;
    move = controls.start(pose);
    await (seconds === undefined
      ? move
      : new Promise((resolve) => setTimeout(resolve, seconds * 1000)));
    if (!isPlaying()) return;
  }
  await move;
  if (isPlaying()) await controls.start("normal");
}

/**
 * Goes through the poses once and comes to rest in "normal". It can't start
 * again before that, so it never jumps.
 */
export function useOnePass(steps = oneStep) {
  const controls = useAnimation();
  /** The pass that is playing. A stopped one finds another here, or none. */
  const playing = useRef<object>(null);

  const play = useCallback(async () => {
    if (playing.current || matchMedia(reducedMotion).matches) return;
    const pass = {};
    playing.current = pass;
    await playSteps(controls, steps, () => playing.current === pass);
    if (playing.current === pass) playing.current = null;
  }, [controls, steps]);

  useEffect(() => {
    const setting = matchMedia(reducedMotion);
    function onChange() {
      if (!setting.matches) return;
      playing.current = null;
      // Stopping only reaches the outer part. This puts every part at rest.
      controls.start("normal", { duration: 0 });
    }
    setting.addEventListener("change", onChange);
    return () => {
      setting.removeEventListener("change", onChange);
      playing.current = null;
      controls.stop();
    };
  }, [controls]);

  return { controls, play };
}

/**
 * Plays when the button or link around the icon is pointed at, reached with
 * the keyboard or tapped. Alone, the icon itself is what counts.
 */
export function usePlayFromHost(
  icon: RefObject<Element | null>,
  play: () => void,
) {
  useEffect(() => {
    const host = icon.current?.closest<HTMLElement>(hosts) ?? icon.current;
    if (!host) return;
    function start() {
      if (!host?.matches(off)) play();
    }
    function onPointer(event: Event) {
      const isMouse = (event as PointerEvent).pointerType === "mouse";
      if (isMouse === (event.type === "pointerenter")) start();
    }
    function onFocus() {
      if (host?.matches(":focus-visible")) start();
    }
    host.addEventListener("pointerenter", onPointer);
    host.addEventListener("pointerup", onPointer);
    host.addEventListener("focus", onFocus);
    return () => {
      host.removeEventListener("pointerenter", onPointer);
      host.removeEventListener("pointerup", onPointer);
      host.removeEventListener("focus", onFocus);
    };
  }, [icon, play]);
}
