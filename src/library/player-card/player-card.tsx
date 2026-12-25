"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 75 becomes 1:15, and 3675 becomes 1:01:15. */
function toClock(seconds: number) {
  const whole = Math.floor(seconds);
  const parts = [Math.floor(whole / 60) % 60, whole % 60];
  const hours = Math.floor(whole / 3600);
  if (hours === 0) return `${parts[0]}:${`${parts[1]}`.padStart(2, "0")}`;
  return [hours, ...parts.map((part) => `${part}`.padStart(2, "0"))].join(":");
}

/** Audio reports NaN before it has loaded, and Infinity for a live stream. */
const toSeconds = (value: number) =>
  Number.isFinite(value) ? Math.max(value, 0) : 0;

function SkipButton({
  back = false,
  label,
  seconds,
  onClick,
}: {
  back?: boolean;
  label: string;
  seconds: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 cursor-pointer touch-manipulation place-items-center rounded-full transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-[background-color,color] motion-reduce:duration-150"
    >
      <span aria-hidden className="relative grid size-9 place-items-center">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("absolute inset-0", back && "-scale-x-100")}
        >
          <path d="M18 5a13.5 13.5 0 1 0 12.7 9M14.5 1.2 18.3 5l-3.8 3.8" />
        </svg>
        <span className="text-xs font-bold tabular-nums">{seconds}</span>
      </span>
    </button>
  );
}

export interface PlayerCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** The track or episode. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The artist or the show. */
  artist?: ReactNode;
  /** The cover, such as an `<img>`. It is on the sleeve and on the record. */
  cover?: ReactNode;
  /** Playing or paused. The parent keeps the state, next to its audio. */
  playing: boolean;
  /** Called with the new state. */
  onPlayingChange: (playing: boolean) => void;
  /** Where it is, in seconds. */
  position: number;
  /** How long it is, in seconds. Without a length, such as for a live stream, there is no bar. */
  duration?: number;
  /** Called with the new position, in seconds. */
  onSeek?: (position: number) => void;
  /** How far the two side buttons jump, in seconds. 0 leaves them out. */
  skip?: number;
  /** Shows that the sound is still on its way. */
  loading?: boolean;
  /** How long the record takes to turn once, in seconds. */
  turnTime?: number;
  /** The button while paused. */
  playLabel?: string;
  /** The button while playing. */
  pauseLabel?: string;
  /** Names the bar. */
  seekLabel?: string;
  /** Names the button that jumps back. */
  backLabel?: string;
  /** Names the button that jumps ahead. */
  aheadLabel?: string;
  /** Read out while the sound is on its way. */
  loadingLabel?: string;
}

export function PlayerCard({
  title,
  headingLevel = 3,
  artist,
  cover,
  playing,
  onPlayingChange,
  position,
  duration = 0,
  onSeek,
  skip = 15,
  loading = false,
  turnTime = 6,
  playLabel = "Play",
  pauseLabel = "Pause",
  seekLabel = "Position",
  backLabel = `Back ${skip} seconds`,
  aheadLabel = `Ahead ${skip} seconds`,
  loadingLabel = "Loading",
  className,
  ...props
}: PlayerCardProps) {
  const Heading = `h${headingLevel}` as const;
  /** Where the finger is on the bar, until it lets go. */
  const [scrub, setScrub] = useState<number | null>(null);
  const [holding, setHolding] = useState(false);
  const length = toSeconds(duration);
  const at = Math.min(scrub ?? toSeconds(position), length || Infinity);
  const share = length > 0 ? at / length : 0;
  const canSeek = length > 0 && onSeek !== undefined;

  function letGo() {
    setHolding(false);
    if (scrub === null) return;
    setScrub(null);
    onSeek?.(scrub);
  }

  function jump(seconds: number) {
    onSeek?.(Math.min(Math.max(at + seconds, 0), length));
  }

  return (
    <article
      {...props}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <style href="player-card" precedence="component">
        {`@keyframes player-card-turn { to { rotate: 1turn } }`}
      </style>
      <div className="flex flex-col @min-[34rem]:flex-row">
        {/* Shut, the sleeve is in the middle. Open, the pair is. */}
        <div
          data-playing={playing ? "" : undefined}
          className="group/sleeve grid shrink-0 place-items-center overflow-clip rounded-t-[calc(var(--radius)*1.8-1px)] bg-muted px-6 py-8 @min-[34rem]:w-1/2 @min-[34rem]:rounded-s-[calc(var(--radius)*1.8-1px)] @min-[34rem]:rounded-e-none"
        >
          <div className="relative aspect-square w-[62%] max-w-64 transition-[translate] duration-[calc(var(--duration)*2.5)] ease-[cubic-bezier(0.32,0.72,0,1)] group-data-playing/sleeve:-translate-x-[22%] motion-reduce:transition-none">
            <div
              aria-hidden
              className="absolute inset-[3%] transition-[translate] duration-[calc(var(--duration)*2.5)] ease-[cubic-bezier(0.32,0.72,0,1)] group-data-playing/sleeve:translate-x-[47%] motion-reduce:transition-none"
            >
              <div
                style={{
                  animation: `player-card-turn ${Math.max(turnTime, 0.5)}s linear infinite`,
                }}
                className="relative grid size-full place-items-center rounded-full bg-foreground bg-[repeating-radial-gradient(circle,transparent_0_3px,color-mix(in_oklab,var(--background)_16%,transparent)_3px_4px)] [animation-play-state:paused] group-data-playing/sleeve:[animation-play-state:running] motion-reduce:animate-none!"
              >
                <div className="relative grid size-[38%] place-items-center overflow-hidden rounded-full bg-primary [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover">
                  {cover}
                  <span className="relative size-[14%] rounded-full bg-muted" />
                </div>
              </div>
            </div>
            <div
              data-failed={cover ? undefined : ""}
              ref={(box) => {
                // It may have failed before React was listening.
                const image = box?.querySelector("img");
                if (box && image?.complete && image.naturalWidth === 0) {
                  box.dataset.failed = "";
                }
              }}
              onErrorCapture={(event) => {
                event.currentTarget.dataset.failed = "";
              }}
              onLoadCapture={(event) => {
                // The icon below loads too, being an svg.
                if (event.target instanceof HTMLImageElement) {
                  delete event.currentTarget.dataset.failed;
                }
              }}
              className="group/photo absolute inset-0 overflow-hidden rounded-lg border border-border bg-secondary text-secondary-foreground shadow-base data-failed:[&_img]:opacity-0 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover"
            >
              {cover}
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute top-1/2 left-1/2 hidden size-1/3 -translate-1/2 group-data-failed/photo:block"
              >
                <path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 grow flex-col justify-center gap-4 p-5">
          <div className="flex flex-col gap-1">
            <Heading className="text-xl font-semibold text-balance wrap-anywhere">
              {title}
            </Heading>
            {artist && (
              <p className="text-pretty wrap-anywhere text-muted-foreground">
                {artist}
              </p>
            )}
          </div>

          {length > 0 && (
            <div>
              <div className="group/bar relative h-11">
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="size-full origin-left bg-primary rtl:origin-right"
                    style={{ transform: `scaleX(${share})` }}
                  />
                </div>
                {canSeek && (
                  <>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(Math.floor(length), 1)}
                      step={1}
                      value={Math.floor(at)}
                      aria-label={seekLabel}
                      aria-valuetext={`${toClock(at)} / ${toClock(length)}`}
                      onPointerDown={() => setHolding(true)}
                      onPointerUp={letGo}
                      onPointerCancel={letGo}
                      onBlur={letGo}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        if (holding) setScrub(next);
                        else onSeek(next);
                      }}
                      // The thumb is 1px, so a press lands where the finger is.
                      className="peer absolute inset-0 size-full cursor-pointer touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
                    />
                    <div
                      // Hangs off the start, where it can never make the page wider.
                      className="pointer-events-none absolute inset-y-0 end-full w-full rtl:[--side:-1] peer-focus-visible:[&>span]:outline-2 peer-focus-visible:[&>span]:outline-offset-2 peer-focus-visible:[&>span]:outline-ring"
                      style={{
                        transform: `translateX(calc(${share * 100}% * var(--side, 1)))`,
                      }}
                    >
                      <span
                        className={cn(
                          "absolute end-0 top-1/2 size-4 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary transition-[scale] duration-(--duration) ease-(--ease) motion-reduce:transition-none rtl:-translate-x-1/2",
                          holding && "scale-125",
                        )}
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="-mt-1.5 flex justify-between text-sm text-muted-foreground tabular-nums">
                <span>{toClock(at)}</span>
                <span>{toClock(length)}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-5">
            {canSeek && skip > 0 && (
              <SkipButton
                back
                label={backLabel}
                seconds={skip}
                onClick={() => jump(-skip)}
              />
            )}
            <button
              type="button"
              aria-label={playing ? pauseLabel : playLabel}
              aria-busy={loading}
              onClick={() => onPlayingChange(!playing)}
              className="grid size-14 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full bg-primary text-primary-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none *:col-start-1 *:row-start-1 hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-[background-color] motion-reduce:duration-150"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-6 *:transition-opacity *:duration-(--duration) *:ease-(--ease) motion-reduce:*:duration-150"
              >
                <path
                  d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7Z"
                  className={cn(playing && "opacity-0")}
                />
                <path
                  d="M7 4.5h3.2v15H7zM13.8 4.5H17v15h-3.2z"
                  className={cn(!playing && "opacity-0")}
                />
              </svg>
              {loading && (
                <svg
                  aria-hidden
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="size-12 animate-spin [animation-duration:0.8s]! motion-reduce:animate-none"
                >
                  <path d="M24 3a21 21 0 0 1 21 21" />
                </svg>
              )}
            </button>
            {canSeek && skip > 0 && (
              <SkipButton
                label={aheadLabel}
                seconds={skip}
                onClick={() => jump(skip)}
              />
            )}
          </div>
          <span role="status" className="sr-only">
            {loading && loadingLabel}
          </span>
        </div>
      </div>
    </article>
  );
}
