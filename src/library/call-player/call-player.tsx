"use client";

import {
  memo,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { SearchField } from "@/library/search-field/search-field";

export type CallSpeaker = {
  id: string;
  name: string;
  /** Required, so that a machine never passes for a person. */
  kind: "person" | "assistant";
};

export type CallLine = {
  id: string;
  /** Seconds from the start of the sound. */
  start: number;
  /** Without it, the line lasts until the next one. */
  end?: number;
  /** The id of a speaker. */
  speaker: string;
  text: string;
  /** The words in it that the machine wasn't sure of. */
  unclear?: readonly string[];
};

const defaultLabels = {
  play: "Play",
  pause: "Pause",
  loading: "Loading the sound",
  bar: "Place in the call",
  /** Beside the button, and what screen readers hear on the bar. */
  time: (at: string, length: string) => `${at} of ${length}`,
  speaking: (names: string) => `${names} speaking`,
  /** Between two names that speak at once. */
  and: " and ",
  speed: (speed: number) => `Speed, ${speed} times`,
  download: "Download",
  playFrom: (time: string) => `Play from ${time}`,
  assistant: "Assistant",
  unknownSpeaker: "Speaker not known",
  written: "A machine wrote this down. Listen when it matters.",
  dotted: "Dotted words are a guess.",
  unclear: "unclear",
  summaryBy: (name: string) => `Summed up by ${name}.`,
  theAssistant: "the assistant",
  back: "Back to where it is",
  noSound: "There’s no recording of this call.",
  gone: "The recording doesn’t load.",
  retry: "Try again",
  noWords: "There’s no transcript of this call.",
  moreWords: "The rest is still being written down.",
  wordsOnTheWay: "The words are still being written down.",
  search: "Search this call",
  found: (at: number, count: number) => `${at} of ${count}`,
  notFound: "Not in this call",
};
export type CallPlayerLabels = typeof defaultLabels;

export interface CallPlayerProps extends Omit<
  ComponentProps<"section">,
  "title" | "children" | "onError"
> {
  title: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** When it was and who answered. */
  description?: ReactNode;
  /** The recording. Nothing is loaded before somebody presses Play. */
  src?: string;
  /** In seconds, as your server knows it. The sound's own takes its place once it is loaded. */
  duration?: number;
  speakers: readonly CallSpeaker[];
  /** What was said, in order. Empty if nobody wrote it down. */
  lines?: readonly CallLine[];
  /** More lines are on their way. */
  loading?: boolean;
  /** What it was about, and who says so. */
  summary?: {
    text: ReactNode;
    writer: { kind: "person"; name: string } | { kind: "assistant" };
  };
  /** Where it starts, in seconds, such as from a link. */
  defaultTime?: number;
  /** Called with every new second. */
  onTimeChange?: (seconds: number) => void;
  /** Called when the recording doesn't load or breaks off, with the second it is at. Fetch a new address and pass it as `src`: the place stays, and it goes on by itself once. */
  onError?: (seconds: number) => void;
  /** The button goes through them. */
  speeds?: readonly number[];
  downloadHref?: string;
  /** Takes the player's place when there is no `src`, such as "Hattie can listen to recordings." */
  noSoundText?: ReactNode;
  labels?: Partial<CallPlayerLabels>;
}

const noLines: readonly CallLine[] = [];

/** From this many lines on, there is a search. */
const manyLines = 20;

/** Lines are drawn in parts, so that a new second in a long call only touches one of them. */
const chunkSize = 50;

/** 75 becomes 1:15, and 3675 becomes 1:01:15. */
function toClock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  const pad = (part: number) => `${part}`.padStart(2, "0");
  const minutes = Math.floor(whole / 60) % 60;
  const hours = Math.floor(whole / 3600);
  return hours === 0
    ? `${minutes}:${pad(whole % 60)}`
    : `${hours}:${pad(minutes)}:${pad(whole % 60)}`;
}

type Timed = CallLine & { end: number };

/** Everybody who speaks at this moment. Lines begin in order, but may overlap. */
function getSpoken(lines: readonly Timed[], time: number) {
  let low = 0;
  let high = lines.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (lines[middle].start <= time) low = middle + 1;
    else high = middle;
  }
  const spoken: string[] = [];
  for (let at = low - 1; at >= Math.max(0, low - 8); at--) {
    if (time < lines[at].end) spoken.unshift(lines[at].id);
  }
  return spoken;
}

export function CallPlayer({
  title,
  headingLevel = 2,
  description,
  src,
  duration = 0,
  speakers,
  lines = noLines,
  loading = false,
  summary,
  defaultTime = 0,
  onTimeChange,
  onError,
  speeds = [1, 1.25, 1.5, 2],
  downloadHref,
  noSoundText,
  labels,
  className,
  ...props
}: CallPlayerProps) {
  const words = { ...defaultLabels, ...labels };
  const Heading = `h${headingLevel}` as const;
  const headingId = useId();
  const audio = useRef<HTMLAudioElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);

  const [state, setState] = useState<"still" | "loading" | "playing" | "gone">(
    "still",
  );
  const [soundLength, setSoundLength] = useState<number>();
  /** How far it is there, for a recording that doesn't say how long it is. */
  const [loadedLength, setLoadedLength] = useState(0);
  /** Somebody has pressed Play, and wants to hear it with a new address too. */
  const wantsSound = useRef(false);
  /** One new address may start by itself. After that it takes a press, or a broken one would be fetched for ever. */
  const mayResume = useRef(false);
  const [speed, setSpeed] = useState(speeds[0] ?? 1);
  /** Where it is. What moves with every frame is on the bar itself. */
  const time = useRef(defaultTime);
  const [second, setSecond] = useState(Math.floor(defaultTime));
  const [spoken, setSpoken] = useState<readonly string[]>([]);
  /** While the bar has the focus it keeps its value, or a screen reader would read out every second over the call. */
  const [told, setTold] = useState<number>();
  const [isFollowing, setIsFollowing] = useState(true);
  /** Until then, what scrolls is this and not a hand. */
  const ownScrollUntil = useRef(0);

  const length =
    soundLength ??
    Math.max(
      duration,
      loadedLength,
      ...lines.slice(-8).map((line) => line.end ?? line.start),
    );
  const timed = useMemo(
    () =>
      lines.map((line, at): Timed => ({
        ...line,
        end: line.end ?? lines[at + 1]?.start ?? length,
      })),
    [lines, length],
  );
  const chunks = useMemo(
    () =>
      Array.from({ length: Math.ceil(timed.length / chunkSize) }, (_, at) =>
        timed.slice(at * chunkSize, (at + 1) * chunkSize),
      ),
    [timed],
  );
  const people = useMemo(
    () =>
      new Map(
        speakers.map((speaker) => [
          speaker.id,
          { ...speaker, label: nameSpeaker(speaker, words) },
        ]),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only these two words of them
    [speakers, words.assistant, words.unknownSpeaker],
  );

  /** Shows where it is. Called with every frame, so it only sets what is new. */
  function show() {
    const at = time.current;
    bar.current?.style.setProperty(
      "--at",
      `${length > 0 ? Math.min(100, (at / length) * 100) : 0}%`,
    );
    const whole = Math.floor(at);
    if (whole !== second) {
      setSecond(whole);
      onTimeChange?.(whole);
    }
    const now = at === 0 && state !== "playing" ? [] : getSpoken(timed, at);
    if (now.join() !== spoken.join()) setSpoken(now);
  }

  function learnLength(sound: HTMLAudioElement) {
    if (Number.isFinite(sound.duration)) {
      setSoundLength(sound.duration);
      return;
    }
    const ends = [sound.seekable, sound.buffered]
      .map((ranges) => (ranges.length ? ranges.end(ranges.length - 1) : 0))
      .filter(Number.isFinite);
    const end = Math.max(sound.currentTime, ...ends);
    setLoadedLength((before) => Math.max(before, end));
  }

  function read() {
    const sound = audio.current;
    if (sound && sound.readyState > 0) time.current = sound.currentTime;
    show();
  }

  const showAgain = useEffectEvent(show);
  useEffect(() => showAgain(), [length, timed]);
  const readFrame = useEffectEvent(read);
  useEffect(() => {
    if (state !== "playing") return;
    let frame = requestAnimationFrame(function next() {
      readFrame();
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [state]);

  function play() {
    const sound = audio.current;
    if (!sound) return;
    if (state === "gone") sound.load();
    wantsSound.current = true;
    mayResume.current = true;
    start(sound);
  }

  function start(sound: HTMLAudioElement) {
    setState("loading");
    setIsFollowing(true);
    sound.play().catch((error: DOMException) => {
      if (error.name === "NotSupportedError") setState("gone");
      // Paused before it began, a new address, or the browser said no.
      else setState((now) => (now === "loading" ? "still" : now));
    });
  }

  const resume = useEffectEvent(() => {
    if (!audio.current || !wantsSound.current || !mayResume.current) return;
    mayResume.current = false;
    start(audio.current);
  });
  useEffect(() => resume(), [src]);

  function goTo(seconds: number) {
    const to = Math.min(Math.max(seconds, 0), length);
    time.current = to;
    if (audio.current && audio.current.readyState > 0) {
      audio.current.currentTime = to;
    }
    setIsFollowing(true);
    if (told !== undefined) setTold(Math.floor(to));
    show();
  }

  /* The lines come along, until somebody scrolls. */

  function reveal(id: string, always = false) {
    const line = list.current?.querySelector(`[data-line="${CSS.escape(id)}"]`);
    if (!line || !player.current) return;
    const { top, bottom } = line.getBoundingClientRect();
    const from = player.current.getBoundingClientRect().bottom;
    const to = getBottom(line);
    if (!always && top >= from && bottom <= to) return;
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    ownScrollUntil.current = performance.now() + (isCalm ? 100 : 1000);
    line.scrollIntoView({
      block: "center",
      behavior: isCalm ? "instant" : "smooth",
    });
  }

  const follow = useEffectEvent(() => {
    if (isFollowing && state === "playing" && spoken[0]) reveal(spoken[0]);
  });
  useEffect(() => follow(), [spoken, state]);

  const onScroll = useEffectEvent((event: Event) => {
    if (performance.now() < ownScrollUntil.current) return;
    if (!isFollowing || state !== "playing") return;
    if (event.target instanceof Node && event.target.contains(list.current)) {
      setIsFollowing(false);
    }
  });
  useEffect(() => {
    const byHand = () => {
      ownScrollUntil.current = 0;
    };
    const scroll = (event: Event) => onScroll(event);
    const options = { capture: true, passive: true };
    addEventListener("scroll", scroll, options);
    addEventListener("wheel", byHand, options);
    addEventListener("touchmove", byHand, options);
    return () => {
      removeEventListener("scroll", scroll, options);
      removeEventListener("wheel", byHand, options);
      removeEventListener("touchmove", byHand, options);
    };
  }, []);

  /* Search */

  const [query, setQuery] = useState("");
  const wanted = useDeferredValue(query.trim().toLowerCase());
  const [foundAt, setFoundAt] = useState(0);
  const found = useMemo(
    () =>
      wanted === ""
        ? []
        : lines.filter(({ text }) => text.toLowerCase().includes(wanted)),
    [lines, wanted],
  );

  function find(at: number) {
    if (found.length === 0) return;
    const next = (at + found.length) % found.length;
    setFoundAt(next);
    setIsFollowing(false);
    reveal(found[next].id, true);
  }

  function playFrom(id: string) {
    const line = lines.find((each) => each.id === id);
    if (!line) return;
    goTo(line.start);
    play();
  }
  // The same function every time, so that only the lines that change are drawn.
  const latest = useRef(playFrom);
  useEffect(() => {
    latest.current = playFrom;
  });
  const [pressLine] = useState(() => (id: string) => latest.current(id));

  function nameSpoken(ids: readonly string[]) {
    const names = ids.map((id) => {
      const line = timed.find((each) => each.id === id);
      return people.get(line?.speaker ?? "")?.label ?? words.unknownSpeaker;
    });
    return [...new Set(names)].join(words.and);
  }
  const tell = (seconds: number) =>
    words.time(toClock(seconds), toClock(length));
  const nowSpeaking = nameSpoken(spoken);
  const foundLine = found[foundAt];
  const hasSound = Boolean(src);
  const isOn = state === "playing" || state === "loading";
  const hasGuesses = lines.some(({ unclear }) => unclear?.length);

  return (
    <section
      aria-labelledby={headingId}
      {...props}
      className={cn(
        "@container w-full max-w-170 min-w-0 text-base text-foreground",
        className,
      )}
    >
      <Heading
        id={headingId}
        className="text-xl/snug font-semibold text-balance wrap-anywhere"
      >
        {title}
      </Heading>
      {description && (
        <p className="mt-1 text-pretty wrap-anywhere text-muted-foreground">
          {description}
        </p>
      )}
      {summary && (
        <div className="mt-4">
          <p className="text-pretty wrap-anywhere">{summary.text}</p>
          <p className="mt-1 text-sm/6 text-muted-foreground">
            {words.summaryBy(
              summary.writer.kind === "person"
                ? summary.writer.name
                : words.theAssistant,
            )}
          </p>
        </div>
      )}
      <div
        ref={player}
        className="sticky top-0 z-10 mt-3 border-b border-border bg-background py-3"
      >
        {hasSound ? (
          <>
            <audio
              ref={audio}
              // Before src. The other way round, it starts to load at once.
              preload="none"
              src={src}
              onLoadedMetadata={({ currentTarget: sound }) => {
                learnLength(sound);
                sound.playbackRate = speed;
                if (time.current > 0 && !(time.current >= sound.duration)) {
                  sound.currentTime = time.current;
                }
              }}
              onDurationChange={(event) => learnLength(event.currentTarget)}
              onProgress={(event) => learnLength(event.currentTarget)}
              onEnded={({ currentTarget: sound }) => {
                wantsSound.current = false;
                setSoundLength(sound.currentTime);
              }}
              onPlaying={() => {
                mayResume.current = true;
                setState("playing");
              }}
              onWaiting={() => setState("loading")}
              onPause={({ currentTarget: sound }) => {
                read();
                if (!sound.error) wantsSound.current = false;
                // One that doesn't load is paused as well, after that.
                setState((now) => (now === "gone" ? now : "still"));
              }}
              // Frames stop while the tab is hidden. This goes on.
              onTimeUpdate={read}
              onSeeked={read}
              // A new address, such as when the old one expired. The place stays.
              onEmptied={() =>
                setState((now) => (now === "loading" ? now : "still"))
              }
              onError={() => {
                setState("gone");
                onError?.(time.current);
              }}
              className="hidden noscript:block noscript:w-full"
              controls
            />
            <div className="flex items-center gap-3 noscript:hidden">
              <button
                type="button"
                aria-label={
                  state === "loading"
                    ? words.loading
                    : isOn
                      ? words.pause
                      : words.play
                }
                aria-busy={state === "loading"}
                onClick={() => (isOn ? audio.current?.pause() : play())}
                className="grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full bg-primary text-primary-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-[background-color]"
              >
                <svg aria-hidden viewBox="0 0 24 24" className="size-6">
                  {state === "loading" ? (
                    <path
                      d="M12 4a8 8 0 1 0 8 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      className="origin-center animate-spin motion-reduce:animate-none"
                    />
                  ) : (
                    <path
                      fill="currentColor"
                      d={
                        isOn
                          ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"
                          : "M8 4.8v14.4a.6.6 0 0 0 .92.5l11.2-7.2a.6.6 0 0 0 0-1L8.92 4.3a.6.6 0 0 0-.92.5z"
                      }
                    />
                  )}
                </svg>
              </button>
              <Bar
                ref={bar}
                label={words.bar}
                time={isOn && told !== undefined ? told : second}
                length={length}
                getText={(seconds) => {
                  const names = nameSpoken(getSpoken(timed, seconds));
                  return names
                    ? `${tell(seconds)}, ${words.speaking(names)}`
                    : tell(seconds);
                }}
                onFocus={() => setTold(second)}
                onBlur={() => setTold(undefined)}
                lines={timed}
                speakers={speakers}
                getTime={() => time.current}
                onSeek={goTo}
              />
              {speeds.length > 1 && (
                <button
                  type="button"
                  aria-label={words.speed(speed)}
                  onClick={() => {
                    const next =
                      speeds[(speeds.indexOf(speed) + 1) % speeds.length];
                    setSpeed(next);
                    if (audio.current) audio.current.playbackRate = next;
                  }}
                  className="h-11 min-w-14 shrink-0 cursor-pointer touch-manipulation rounded-lg text-sm font-semibold tabular-nums select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <bdi dir="ltr">{speed}×</bdi>
                </button>
              )}
            </div>
            <div className="mt-1 flex min-h-6 items-center justify-between gap-4 ps-14 text-sm/6 noscript:hidden">
              {state === "gone" ? (
                <p role="alert" className="text-pretty text-destructive">
                  {words.gone}{" "}
                  <button type="button" onClick={play} className={textButton}>
                    {words.retry}
                  </button>
                </p>
              ) : (
                <p
                  aria-hidden
                  className="min-w-0 truncate text-muted-foreground tabular-nums"
                >
                  <bdi className="text-foreground">{tell(second)}</bdi>
                  {nowSpeaking && `  ${nowSpeaking}`}
                </p>
              )}
              {!isFollowing && state === "playing" ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsFollowing(true);
                    // It goes away now.
                    player.current?.querySelector("button")?.focus();
                    const at =
                      getSpoken(timed, time.current)[0] ??
                      timed.findLast(({ start }) => start <= time.current)?.id;
                    if (at) reveal(at, true);
                  }}
                  className={textButton}
                >
                  {words.back}
                </button>
              ) : (
                downloadHref && (
                  <a href={downloadHref} download className={textButton}>
                    {words.download}
                  </a>
                )
              )}
            </div>
          </>
        ) : (
          <p className="text-pretty wrap-anywhere text-muted-foreground">
            {noSoundText ?? words.noSound}
          </p>
        )}
        {lines.length >= manyLines && (
          <div className="mt-2 flex items-center noscript:hidden">
            <SearchField
              label={words.search}
              placeholder={words.search}
              collapsible={false}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setFoundAt(-1);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) {
                  return;
                }
                event.preventDefault();
                find(foundAt + (event.shiftKey ? -1 : 1));
              }}
              className="min-w-0 flex-1"
            />
            <p
              role="status"
              className="ms-3 shrink-0 text-sm text-muted-foreground tabular-nums empty:ms-0"
            >
              {wanted &&
                (found.length === 0
                  ? words.notFound
                  : words.found(Math.max(foundAt, 0) + 1, found.length))}
            </p>
          </div>
        )}
      </div>
      {lines.length > 0 && (
        <p className="mt-3 text-sm/6 text-pretty text-muted-foreground">
          {words.written}
          {hasGuesses && ` ${words.dotted}`}
        </p>
      )}
      <ol ref={list} className="mt-2">
        {chunks.map((chunk) => (
          <Lines
            key={chunk[0].id}
            lines={chunk}
            people={people}
            playFromLabel={words.playFrom}
            unknownLabel={words.unknownSpeaker}
            unclearLabel={words.unclear}
            wanted={wanted}
            // Text, so that it is the same as long as nothing changed.
            spoken={getOwn(chunk, spoken)}
            found={getOwn(chunk, foundLine ? [foundLine.id] : [])}
            onPlay={hasSound ? pressLine : undefined}
          />
        ))}
      </ol>
      <p
        role="status"
        className="mt-3 text-pretty text-muted-foreground empty:hidden"
      >
        {loading
          ? lines.length > 0
            ? words.moreWords
            : words.wordsOnTheWay
          : lines.length === 0 && words.noWords}
      </p>
    </section>
  );
}

const textButton =
  "relative shrink-0 cursor-pointer touch-manipulation rounded-sm text-sm/6 font-semibold whitespace-nowrap text-foreground underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-2.5";

/** An assistant with a human name still says what it is. */
function nameSpeaker(
  { kind, name }: CallSpeaker,
  { assistant, unknownSpeaker }: CallPlayerLabels,
) {
  if (kind === "person") return name;
  if (kind !== "assistant") return unknownSpeaker;
  return name.toLowerCase() === assistant.toLowerCase() || !name
    ? assistant
    : `${assistant} ${name}`;
}

/** The lower edge of what somebody sees of the lines. */
function getBottom(element: Element) {
  let bottom = innerHeight;
  for (let each = element.parentElement; each; each = each.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(each).overflowY)) {
      bottom = Math.min(bottom, each.getBoundingClientRect().bottom);
    }
  }
  return bottom;
}

type Block = { start: number; end: number; isPerson: boolean };

/** Two rows, so that one can see who talks how much. What is too close to tell apart is one block. */
function getRows(
  lines: readonly Timed[],
  speakers: readonly CallSpeaker[],
  length: number,
) {
  const kinds = new Map(speakers.map(({ id, kind }) => [id, kind]));
  const isMixed = new Set(kinds.values()).size > 1;
  const rows: Block[][] = [[], []];
  for (const { speaker, start, end } of lines) {
    const isPerson = kinds.get(speaker) === "person";
    // A machine above and people below. If all are the same, the first above.
    const isLower = isMixed ? isPerson : speaker !== speakers[0]?.id;
    const row = rows[isLower ? 1 : 0];
    const last = row.at(-1);
    if (last && start - last.end < length * 0.004) {
      last.end = Math.max(last.end, end);
    } else row.push({ start, end, isPerson });
  }
  return rows.filter((row) => row.length > 0);
}

function Bar({
  ref,
  label,
  time,
  length,
  getText,
  onFocus,
  onBlur,
  lines,
  speakers,
  getTime,
  onSeek,
}: {
  ref: React.RefObject<HTMLDivElement | null>;
  label: string;
  time: number;
  length: number;
  getText: (seconds: number) => string;
  onFocus: () => void;
  onBlur: () => void;
  lines: readonly Timed[];
  speakers: readonly CallSpeaker[];
  getTime: () => number;
  onSeek: (seconds: number) => void;
}) {
  const rows = useMemo(
    () => getRows(lines, speakers, length),
    [lines, speakers, length],
  );
  const toShare = (seconds: number) =>
    length > 0 ? `${Math.min(100, (seconds / length) * 100)}%` : "0%";

  function seekTo(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    onSeek(((event.clientX - left) / width) * length);
  }

  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowRight: 5,
      ArrowUp: 5,
      ArrowLeft: -5,
      ArrowDown: -5,
      PageUp: 30,
      PageDown: -30,
      Home: -Infinity,
      End: Infinity,
    };
    const step = steps[event.key];
    if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    onSeek(getTime() + step);
  }

  return (
    <div
      ref={ref}
      // Time goes from left to right in every language's players.
      dir="ltr"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.floor(length)}
      aria-valuenow={Math.min(time, Math.floor(length))}
      aria-valuetext={getText(time)}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        seekTo(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          seekTo(event);
        }
      }}
      className="relative h-11 min-w-0 flex-1 cursor-pointer touch-pan-y rounded-md select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="absolute inset-0 overflow-clip rounded-md bg-muted">
        <div
          className="absolute inset-0 -translate-x-full bg-secondary"
          style={{ translate: "var(--at, 0%)" }}
        />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 flex flex-col justify-center gap-1.5"
      >
        {rows.length === 0 && <div className="h-0.5 bg-muted-foreground" />}
        {rows.map((row, at) => (
          <div key={at} className="relative h-2.5">
            {row.map(({ start, end, isPerson }) => (
              <div
                key={start}
                style={{ left: toShare(start), width: toShare(end - start) }}
                className={cn(
                  "absolute inset-y-0 min-w-0.5 rounded-xs",
                  isPerson
                    ? "bg-primary"
                    : "border-[1.5px] border-foreground bg-background",
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 overflow-x-clip">
        <div
          style={{ translate: "var(--at, 0%)" }}
          className="absolute inset-0 border-s-2 border-foreground"
        />
      </div>
    </div>
  );
}

type NamedSpeaker = CallSpeaker & { label: string };

/** Which of these are in this part. Ids may hold anything, so they are JSON. */
const getOwn = (lines: readonly Timed[], ids: readonly string[]) =>
  JSON.stringify(ids.filter((id) => lines.some((line) => line.id === id)));

const Lines = memo(function Lines({
  lines,
  people,
  playFromLabel,
  unknownLabel,
  unclearLabel,
  wanted,
  spoken,
  found,
  onPlay,
}: {
  lines: readonly Timed[];
  people: ReadonlyMap<string, NamedSpeaker>;
  playFromLabel: (time: string) => string;
  unknownLabel: string;
  unclearLabel: string;
  wanted: string;
  spoken: string;
  found: string;
  onPlay?: (id: string) => void;
}) {
  const spokenIds: string[] = JSON.parse(spoken);
  const foundIds: string[] = JSON.parse(found);
  return lines.map((line) => {
    const speaker = people.get(line.speaker);
    const clock = toClock(line.start);
    return (
      <Line
        key={line.id}
        id={line.id}
        clock={clock}
        playLabel={playFromLabel(clock)}
        name={speaker?.label ?? unknownLabel}
        isPerson={speaker?.kind === "person"}
        text={line.text}
        unclear={line.unclear}
        unclearLabel={unclearLabel}
        wanted={wanted}
        isFound={foundIds.includes(line.id)}
        isSpoken={spokenIds.includes(line.id)}
        onPlay={onPlay}
      />
    );
  });
});

const Line = memo(function Line({
  id,
  clock,
  playLabel,
  name,
  isPerson,
  text,
  unclear,
  unclearLabel,
  wanted,
  isFound,
  isSpoken,
  onPlay,
}: {
  id: string;
  clock: string;
  playLabel: string;
  name: string;
  isPerson: boolean;
  text: string;
  unclear?: readonly string[];
  unclearLabel: string;
  wanted: string;
  isFound: boolean;
  isSpoken: boolean;
  onPlay?: (id: string) => void;
}) {
  return (
    // The button is for keys and screen readers. A mouse may press the whole
    // line, and can still mark words in it to copy them.
    <li
      data-line={id}
      aria-current={isSpoken || undefined}
      onClick={
        onPlay &&
        (() => {
          if (getSelection()?.isCollapsed !== false) onPlay(id);
        })
      }
      className={cn(
        "-mx-3 grid items-baseline grid-cols-[auto_1fr] gap-x-3 rounded-lg px-3 py-2 transition-colors duration-150 @lg:grid-cols-[3.5rem_8rem_1fr]",
        onPlay && "cursor-pointer noscript:cursor-auto",
        isSpoken
          ? "bg-secondary text-secondary-foreground"
          : onPlay && "hover:bg-muted",
        isFound && "outline-2 -outline-offset-2 outline-foreground",
      )}
    >
      {onPlay ? (
        <button
          type="button"
          aria-label={playLabel}
          onClick={(event) => {
            event.stopPropagation();
            onPlay(id);
          }}
          className="relative cursor-pointer touch-manipulation self-start rounded-sm text-start text-sm/6 tabular-nums underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring noscript:pointer-events-none noscript:no-underline pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
        >
          {clock}
        </button>
      ) : (
        <span className="text-sm/6 tabular-nums">{clock}</span>
      )}
      <span className="min-w-0 text-sm/6 font-semibold wrap-anywhere">
        <span
          className={cn(
            !isPerson &&
              "inline-block rounded-md border border-current px-1.5 leading-5",
          )}
        >
          {name}
        </span>
        <span className="sr-only">, </span>
      </span>
      <span
        dir="auto"
        className="col-span-2 min-w-0 text-pretty wrap-anywhere @lg:col-span-1"
      >
        {getPieces(text, unclear, wanted).map((piece, at) =>
          piece.isUnclear || piece.isWanted ? (
            <span
              key={at}
              className={cn(
                piece.isUnclear &&
                  "underline decoration-dotted decoration-2 underline-offset-4",
                piece.isWanted &&
                  "rounded-xs bg-primary text-primary-foreground",
              )}
            >
              {piece.text}
              {piece.isUnclear && (
                <span className="sr-only"> ({unclearLabel})</span>
              )}
            </span>
          ) : (
            piece.text
          ),
        )}
      </span>
    </li>
  );
});

type Piece = { text: string; isUnclear?: boolean; isWanted?: boolean };

/** Cuts a line where a word is unclear or searched for. */
function getPieces(
  text: string,
  unclear: readonly string[] = [],
  wanted: string,
) {
  const marks: { from: number; to: number; isUnclear: boolean }[] = [];
  for (const word of unclear) {
    const from = word ? text.indexOf(word) : -1;
    if (from >= 0) {
      marks.push({ from, to: from + word.length, isUnclear: true });
    }
  }
  // Some letters get longer in lower case, and then the places don't match.
  const low = text.toLowerCase();
  if (wanted && low.length === text.length) {
    let from = low.indexOf(wanted);
    while (from >= 0) {
      marks.push({ from, to: from + wanted.length, isUnclear: false });
      from = low.indexOf(wanted, from + wanted.length);
    }
  }
  if (marks.length === 0) return [{ text }] as Piece[];
  const cuts = [
    ...new Set([
      0,
      text.length,
      ...marks.flatMap(({ from, to }) => [from, to]),
    ]),
  ].sort((a, b) => a - b);
  return cuts.slice(1).map((to, at): Piece => {
    const from = cuts[at];
    const over = marks.filter((mark) => mark.from <= from && mark.to >= to);
    return {
      text: text.slice(from, to),
      isUnclear: over.some((mark) => mark.isUnclear),
      isWanted: over.some((mark) => !mark.isUnclear),
    };
  });
}
