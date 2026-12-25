"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { IconPlayer, type IconHandle } from "@/icons/icon-player";
import type { IconConcept } from "@/icons/wall";
import { cn } from "@/lib/utils";
import { focusRing } from "../styles";
import { getDrawings } from "./load";

/** Crossing the wall must not leave a trail of moving icons. */
const playDelay = 80;

/** What someone picked with. */
export type Input = "mouse" | "touch" | "keyboard";

export function getInput({ detail, nativeEvent }: MouseEvent): Input {
  if (detail === 0) return "keyboard";
  return (nativeEvent as globalThis.PointerEvent).pointerType === "touch"
    ? "touch"
    : "mouse";
}

/** The drawing once it is here. Asks for it as long as it is shown. */
export function useDrawing(dataUrl: string, id: string) {
  const [store] = useState(() => {
    const drawings = getDrawings(dataUrl);
    return {
      subscribe: (tell: () => void) => drawings.subscribe(id, tell),
      get: () => drawings.get(id),
    };
  });
  const loaded = useSyncExternalStore(
    store.subscribe,
    store.get,
    () => undefined,
  );
  return {
    drawing: typeof loaded === "object" ? loaded.value : undefined,
    hasFailed: loaded === "failed",
  };
}

/** Plays an icon after a moment, unless the pointer or the focus leaves. */
export function usePlayLater() {
  const player = useRef<IconHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function playLater(also?: () => void) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      player.current?.play();
      also?.();
    }, playDelay);
  }
  return {
    player,
    playLater,
    dontPlay: () => clearTimeout(timer.current),
  };
}

function RetryArrow() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4">
      <path
        d="M13 8a5 5 0 1 1-1.5-3.6L13 6M13 2.8V6H9.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type TileActions = {
  /** Someone is about to pick it. */
  prepare: (id: string) => void;
  pick: (id: string, input: Input) => void;
  focus: (index: number) => void;
};

export type Flash = "copied" | "failed";

export const Tile = memo(function Tile({
  dataUrl,
  icon,
  label,
  name,
  index,
  isStop,
  isPicked,
  flash,
  actions,
}: {
  dataUrl: string;
  icon: IconConcept;
  /** Different from every other tile in its list. */
  label: string;
  /** The label as it fits here, with a line break. */
  name: string;
  /** Counted through all sections. */
  index: number;
  /** The one tile that Tab reaches. */
  isStop: boolean;
  isPicked: boolean;
  flash?: Flash;
  actions: TileActions;
}) {
  const { id } = icon.versions[0];
  const { drawing, hasFailed } = useDrawing(dataUrl, id);
  const [hadDrawing] = useState(!!drawing);
  const button = useRef<HTMLButtonElement>(null);
  const { player, playLater, dontPlay } = usePlayLater();

  useEffect(() => {
    // It arrived under the pointer.
    if (!drawing || hadDrawing) return;
    if (button.current?.matches(":hover, :focus-visible")) {
      player.current?.play();
    }
  }, [drawing, hadDrawing, player]);

  const start = () => playLater(() => actions.prepare(id));
  const count = icon.versions.length;

  return (
    <button
      ref={button}
      type="button"
      data-index={index}
      tabIndex={isStop ? 0 : -1}
      aria-pressed={isPicked}
      aria-label={
        hasFailed
          ? `${label}, didn't load, try again`
          : count > 1
            ? `${label}, ${count} versions`
            : label
      }
      onPointerEnter={(event: PointerEvent) => {
        if (event.pointerType !== "touch") start();
      }}
      onPointerLeave={dontPlay}
      onFocus={(event: FocusEvent) => {
        actions.focus(index);
        if (event.currentTarget.matches(":focus-visible")) start();
      }}
      onBlur={dontPlay}
      onClick={(event) => {
        if (hasFailed) return getDrawings(dataUrl).retry();
        const input = getInput(event);
        if (input === "touch") player.current?.play();
        actions.pick(id, input);
      }}
      className={cn(
        "group flex h-26 w-full min-w-0 cursor-pointer touch-manipulation scroll-mt-[calc(var(--covered)+0.5rem)] scroll-mb-[calc(var(--tray,0px)+1.5rem)] flex-col items-center gap-3 rounded-xl px-1 pt-5 text-foreground transition-colors duration-150 ease-[ease] select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] hover:bg-muted aria-pressed:bg-secondary motion-reduce:transition-none",
        focusRing,
        // Inside, where the sticky heading above can't cover it.
        "focus-visible:-outline-offset-2",
      )}
    >
      <span className="grid size-7 shrink-0 place-items-center transition-[scale] duration-120 ease-base group-active:scale-92 motion-reduce:transition-none">
        {drawing ? (
          <IconPlayer
            drawing={drawing}
            size={28}
            listens={false}
            playRef={player}
            className={cn(
              !hadDrawing &&
                "transition-opacity duration-150 starting:opacity-0",
            )}
          />
        ) : (
          <span className="grid size-7 place-items-center rounded-lg bg-muted">
            {hasFailed && <RetryArrow />}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={cn(
          "text-center text-xs whitespace-pre transition-colors duration-150 ease-[ease] motion-reduce:transition-none",
          flash === "copied"
            ? "font-semibold text-primary"
            : flash === "failed"
              ? "font-semibold text-destructive"
              : "text-muted-foreground group-hover:text-foreground group-aria-pressed:text-foreground",
        )}
      >
        {flash === "copied"
          ? "Copied"
          : flash === "failed"
            ? "Not copied"
            : name}
      </span>
    </button>
  );
});
