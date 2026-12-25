"use client";

import Link from "next/link";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { getStroke, hasStroke, strokeRange } from "@/icons/drawing";
import { IconPlayer, type IconHandle } from "@/icons/icon-player";
import type { IconConcept, IconVersion } from "@/icons/wall";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import { focusRing } from "../styles";
import { collectionPath } from "./address";
import { toCodeUrl, useCode, type Language } from "./load";
import { fitCode } from "./rows";
import { getInput, useDrawing, usePlayLater, type Input } from "./tile";
import type { LibraryInfo } from "./view";

export type Problem = {
  kind: "noCode" | "refused";
  input: Input;
};

const languages = [
  { value: "ts", label: "TS" },
  { value: "js", label: "JS" },
] satisfies { value: Language; label: string }[];

const buttonClass = cn(
  "inline-flex h-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg px-3 @min-[20rem]:px-4 text-sm font-semibold whitespace-nowrap transition-[background-color,scale] duration-120 ease-base select-none motion-safe:active:scale-97 motion-reduce:transition-none",
  focusRing,
);
const quietClass = "border border-input hover:bg-muted";
const linkClass = cn(
  "relative rounded-sm whitespace-nowrap pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:h-11 underline decoration-input underline-offset-3 transition-colors hover:text-foreground",
  focusRing,
);

/* The tray has one row when it is wide enough for everything beside the name,
   and versions need more width. Before that, they share the second row with
   the buttons as soon as both fit. */
const oneRow = {
  plain: {
    bar: "@min-[40rem]:grid-cols-[6rem_minmax(0,1fr)_auto_auto] @min-[40rem]:items-center @min-[40rem]:gap-4",
    preview: "@min-[40rem]:size-24 @min-[40rem]:*:size-14",
    name: "@min-[40rem]:text-xl",
    second: "@min-[40rem]:contents",
    actions:
      "@min-[40rem]:[&_button]:h-10 @min-[40rem]:[&_button]:grow-0 @min-[40rem]:[&_label]:min-h-8",
    close: "@min-[40rem]:col-auto @min-[40rem]:row-auto @min-[40rem]:-ml-2",
  },
  versions: {
    bar: "@min-[52rem]:grid-cols-[6rem_minmax(10rem,1fr)_minmax(0,auto)_auto_auto] @min-[52rem]:items-center @min-[52rem]:gap-4",
    preview: "@min-[52rem]:size-24 @min-[52rem]:*:size-14",
    name: "@min-[52rem]:text-xl",
    second: "@min-[28rem]:flex-row @min-[52rem]:contents",
    actions:
      "@min-[28rem]:grow @min-[52rem]:[&_button]:h-10 @min-[52rem]:[&_button]:grow-0 @min-[52rem]:[&_label]:min-h-8",
    close: "@min-[52rem]:col-auto @min-[52rem]:row-auto @min-[52rem]:-ml-2",
  },
};

function toVersionName(
  { slug, library, style }: IconVersion,
  versions: readonly IconVersion[],
  libraries: readonly LibraryInfo[],
) {
  const info = libraries.find(({ id }) => id === library);
  const styleName = info?.styles.find(({ id }) => id === style)?.name;
  const isTwice =
    versions.filter((one) => one.library === library && one.style === style)
      .length > 1;
  return [info?.name, styleName, isTwice && slug].filter(Boolean).join(", ");
}

function VersionButton({
  dataUrl,
  version,
  label,
  isChosen,
  onPrepare,
  onPick,
}: {
  dataUrl: string;
  version: IconVersion;
  label: string;
  isChosen: boolean;
  onPrepare: () => void;
  onPick: (input: Input) => void;
}) {
  const { drawing } = useDrawing(dataUrl, version.id);
  const { player, playLater, dontPlay } = usePlayLater();
  const button = useRef<HTMLButtonElement>(null);

  // Brings the chosen one into the row, without moving the page.
  useLayoutEffect(() => {
    const row = button.current?.parentElement;
    if (!isChosen || !row || !button.current) return;
    const own = button.current.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    if (own.right > box.right) row.scrollLeft += own.right - box.right + 4;
    if (own.left < box.left) row.scrollLeft -= box.left - own.left + 4;
  }, [isChosen]);

  return (
    <button
      ref={button}
      type="button"
      aria-label={label}
      aria-pressed={isChosen}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") playLater(onPrepare);
      }}
      onPointerLeave={dontPlay}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) playLater(onPrepare);
      }}
      onBlur={dontPlay}
      onClick={(event) => {
        const input = getInput(event);
        if (input === "touch") player.current?.play();
        onPick(input);
      }}
      className={cn(
        "grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg transition-colors hover:bg-muted aria-pressed:bg-secondary motion-reduce:transition-none",
        focusRing,
        "focus-visible:-outline-offset-2",
      )}
    >
      {drawing ? (
        <IconPlayer
          drawing={drawing}
          size={24}
          listens={false}
          playRef={player}
        />
      ) : (
        <span className="size-6 rounded-md bg-background" />
      )}
    </button>
  );
}

/** Plays when the icon was opened by pointing, and when it is pointed at. */
function Preview({
  dataUrl,
  id,
  stroke,
  plays,
  className,
}: {
  dataUrl: string;
  id: string;
  stroke?: number;
  plays: boolean;
  className: string;
}) {
  const { drawing } = useDrawing(dataUrl, id);
  const player = useRef<IconHandle>(null);
  const hasDrawing = !!drawing;
  const playsNow = useRef(plays);

  useEffect(() => {
    if (!hasDrawing || !playsNow.current) return;
    playsNow.current = false;
    player.current?.play();
  }, [hasDrawing]);

  return (
    <div
      aria-hidden
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") player.current?.play();
      }}
      onClick={() => player.current?.play()}
      className={cn(
        "grid size-16 place-items-center rounded-lg bg-muted *:size-10",
        className,
      )}
    >
      {drawing && (
        <IconPlayer
          drawing={drawing}
          strokeWidth={stroke}
          listens={false}
          playRef={player}
        />
      )}
    </div>
  );
}

function StrokeControl({
  dataUrl,
  id,
  value,
  onChange,
}: {
  dataUrl: string;
  id: string;
  value?: number;
  onChange: (value?: number) => void;
}) {
  const input = useId();
  const { drawing } = useDrawing(dataUrl, id);
  if (!drawing || !hasStroke(drawing)) return null;
  const own = getStroke(drawing);
  const shown = value ?? own;

  return (
    <div className="flex h-11 max-w-90 items-center gap-3 text-sm">
      <label htmlFor={input} className="font-medium">
        Stroke
      </label>
      <span aria-hidden className="min-w-8 text-muted-foreground tabular-nums">
        {shown}
      </span>
      <input
        id={input}
        type="range"
        {...strokeRange}
        value={shown}
        onChange={(event) => {
          const next = event.target.valueAsNumber;
          onChange(next === own ? undefined : next);
        }}
        className={cn(
          "h-11 min-w-0 grow cursor-pointer rounded-lg accent-primary",
          focusRing,
          "focus-visible:-outline-offset-2",
        )}
      />
    </div>
  );
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Shows the icon that was picked, and copies it. */
export function Tray({
  dataUrl,
  libraries,
  icon,
  version,
  isOpen,
  isInstant,
  plays,
  language,
  stroke,
  isCodeOpen,
  isCopied,
  problem,
  onPrepare,
  onPick,
  onLanguage,
  onStroke,
  onCopy,
  onCode,
  onClose,
  onGrow,
  ref,
}: {
  dataUrl: string;
  libraries: readonly LibraryInfo[];
  /** Stays while the tray leaves. */
  icon: IconConcept;
  version: IconVersion;
  isOpen: boolean;
  /** Without a transition, after a key or on arrival. */
  isInstant: boolean;
  plays: boolean;
  language: Language;
  stroke?: number;
  isCodeOpen: boolean;
  isCopied: boolean;
  problem?: Problem;
  onPrepare: (id: string) => void;
  onPick: (id: string, input: Input) => void;
  onLanguage: (language: Language) => void;
  onStroke: (stroke?: number) => void;
  onCopy: (input: Input) => void;
  onCode: (input: Input) => void;
  onClose: (input: Input) => void;
  /** A message has made the tray higher. */
  onGrow: () => void;
  ref: Ref<HTMLDivElement>;
}) {
  const { id, slug, library, style } = version;
  const { versions } = icon;
  const info = libraries.find((one) => one.id === library);
  const ownStyle = info?.styles.find((one) => one.id === style);
  const licence = ownStyle?.licence;
  const styleName = info && info.styles.length > 1 ? ownStyle?.name : undefined;
  const layout = versions.length > 1 ? oneRow.versions : oneRow.plain;

  const card = useRef<HTMLDivElement>(null);
  const codeBox = useRef<HTMLDivElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const [attempt, setAttempt] = useState(0);
  const request = { id, language, stroke };
  // Dragging the slider asks once, for where it stops.
  const delay = stroke === undefined ? 0 : 150;
  const plain = useCode(
    isOpen ? toCodeUrl(dataUrl, request) : undefined,
    attempt,
    delay,
  );
  const coloured = useCode(
    isOpen && isCodeOpen
      ? toCodeUrl(dataUrl, { ...request, html: true })
      : undefined,
    attempt,
    delay,
  );
  const hasFailed = plain.hasFailed && (coloured.hasFailed || !isCodeOpen);
  // Another line width keeps the old code until the new one is here.
  const isSameFile = coloured.last?.file.name === `${id}.${language}x`;
  const code = hasFailed
    ? undefined
    : ((isSameFile && isCodeOpen ? coloured.last : undefined) ?? plain.code);
  const html = code?.file.html;
  // The names without their versions, such as "motion@^15.0.3".
  const needs = code?.packages
    .map((name) => name.replace(/(?<=.)@.*/, ""))
    .join(" and ");
  const hasNoCode = problem?.kind === "noCode" || (isCodeOpen && hasFailed);
  const isRefused = problem?.kind === "refused";

  // Before the page looks whether the tray covers the picked tile.
  useLayoutEffect(() => {
    function fit() {
      const box = codeBox.current;
      const code = box?.parentElement;
      const tray = card.current?.parentElement;
      if (!box || !code?.parentElement || !card.current || !tray) return;
      const value = getComputedStyle(tray);
      const header = document.querySelector("header")?.offsetHeight ?? 0;
      const { height, isCrowded } = fitCode({
        screen: document.documentElement.clientHeight,
        header,
        covered: parseFloat(value.scrollMarginTop),
        bottom: parseFloat(value.bottom),
        rest:
          card.current.offsetHeight -
          code.parentElement.offsetHeight +
          code.offsetHeight -
          box.offsetHeight,
      });
      box.style.height = `${height}px`;
      tray.toggleAttribute("data-crowded", isCrowded);
    }
    fit();
    const observer = new ResizeObserver(fit);
    if (card.current) observer.observe(card.current);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [isOpen, id, problem, needs]);

  const grow = useEffectEvent(onGrow);
  useEffect(() => {
    if (hasNoCode) grow();
  }, [hasNoCode, id]);

  // Again when the coloured code takes the place of the plain one.
  useEffect(() => {
    if (!isRefused || !codeBox.current || !code) return;
    getSelection()?.selectAllChildren(codeBox.current);
  }, [isRefused, code, html]);

  const press = (act: (input: Input) => void) => (event: MouseEvent) =>
    act(getInput(event));

  let message: ReactNode;
  if (hasNoCode) {
    message = (
      <>
        <p>The code for {slug} didn’t load.</p>
        <button
          type="button"
          onClick={(event) => {
            setAttempt((count) => count + 1);
            if (problem) onCopy(getInput(event));
            // This button goes away.
            copyButton.current?.focus({ preventScroll: true });
          }}
          className={cn(buttonClass, quietClass, "text-foreground")}
        >
          Try again
        </button>
      </>
    );
  } else if (isRefused) {
    message = (
      <p>
        Your browser blocked the copy. The code is selected,{" "}
        {problem.input === "touch"
          ? "hold it to copy."
          : `press ${isMac() ? "⌘ C" : "Ctrl C"}.`}
      </p>
    );
  }

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Picked icon"
      inert={!isOpen}
      className={cn(
        "sticky bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-8 scroll-mt-(--covered) mt-auto transition-[opacity,translate,display] transition-discrete ease-base before:absolute before:inset-x-0 before:top-full before:h-[calc(1rem+env(safe-area-inset-bottom,0px))] before:bg-background motion-reduce:transition-none",
        isOpen
          ? "block duration-240 starting:translate-y-4 starting:opacity-0"
          : "pointer-events-none hidden translate-y-2 opacity-0 duration-160",
        isInstant && "transition-none",
      )}
    >
      {/* On top of the strip below, or that would cut off the shadow. */}
      <div
        ref={card}
        className="@container relative rounded-2xl border border-border bg-popover text-popover-foreground shadow-[var(--shadow),0_12px_32px_light-dark(rgb(90_70_30/0.14),rgb(0_8_12/0.5))]"
      >
        <div
          className={cn(
            "grid grid-cols-[4rem_minmax(0,1fr)_auto] gap-3 p-3",
            layout.bar,
          )}
        >
          <Preview
            key={id}
            dataUrl={dataUrl}
            id={id}
            stroke={stroke}
            plays={plays}
            className={layout.preview}
          />
          <div className="min-w-0 self-center pointer-coarse:pb-3">
            <p
              className={cn(
                "text-lg leading-6 font-semibold wrap-anywhere @min-[40rem]:leading-7",
                layout.name,
              )}
            >
              {slug}
            </p>
            <p className="text-sm text-muted-foreground">
              <a
                href={code?.source ?? info?.url}
                className={cn(linkClass, "after:bottom-0")}
              >
                {info?.name}
              </a>
              {styleName && `, ${styleName} style`},{" "}
              <Link
                href={`${collectionPath}/licences#${library}`}
                prefetch={false}
                aria-label={`${licence} ${licence?.includes(" ") ? "licences" : "licence"}`}
                className={cn(linkClass, "after:top-0")}
              >
                {licence}
              </Link>
              {/* Keeps its place until the code is here, or the tray would grow
                  over the picked tile. */}
              {needs !== "" && (
                <span className={cn(!needs && "invisible")}>
                  . Needs {needs ?? "motion"}.
                </span>
              )}
            </p>
          </div>
          <div
            className={cn(
              "relative z-1 col-span-full flex flex-col gap-3",
              layout.second,
            )}
          >
            {versions.length > 1 && (
              <div
                role="group"
                aria-label="Versions"
                className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] @min-[52rem]:max-w-60"
              >
                {versions.map((one) => (
                  <VersionButton
                    key={one.id}
                    dataUrl={dataUrl}
                    version={one}
                    label={toVersionName(one, versions, libraries)}
                    isChosen={one.id === id}
                    onPrepare={() => onPrepare(one.id)}
                    onPick={(input) => onPick(one.id, input)}
                  />
                ))}
              </div>
            )}
            <div
              className={cn("flex shrink-0 items-center gap-2", layout.actions)}
            >
              <SegmentedControl
                label="Language"
                options={languages}
                value={language}
                onValueChange={(next) => onLanguage(next as Language)}
                bounce={0}
                className="rounded-lg border border-border bg-card p-[3px] [&_label]:min-h-9 [&_label]:after:absolute [&_label]:after:inset-x-0 [&_label]:after:-inset-y-1 [&_label>[aria-hidden]]:border-transparent [&_label>[aria-hidden]]:bg-secondary [&_label>[aria-hidden]]:shadow-none"
              />
              <button
                ref={copyButton}
                type="button"
                onClick={press(onCopy)}
                className={cn(
                  buttonClass,
                  "grow bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary)_90%,var(--foreground))]",
                )}
              >
                {/* Both labels share a cell, so the button keeps its width. */}
                <span className="grid *:col-start-1 *:row-start-1">
                  <span className={cn(isCopied && "invisible")}>Copy</span>
                  <span className={cn(!isCopied && "invisible")}>Copied</span>
                </span>
              </button>
              <button
                type="button"
                aria-expanded={isCodeOpen}
                onClick={press(onCode)}
                className={cn(buttonClass, quietClass)}
              >
                Code
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={press(onClose)}
            className={cn(
              "col-start-3 row-start-1 grid size-11 cursor-pointer touch-manipulation place-items-center rounded-lg transition-colors hover:bg-muted motion-reduce:transition-none",
              focusRing,
              layout.close,
            )}
          >
            <svg aria-hidden viewBox="0 0 20 20" className="size-5">
              <path
                d="m5 5 10 10M15 5 5 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        {message && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 pb-3 text-sm font-medium text-pretty text-destructive">
            {message}
          </div>
        )}
        <div
          inert={!isCodeOpen}
          className={cn(
            "grid transition-[grid-template-rows] duration-180 ease-out motion-reduce:transition-none",
            isCodeOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            isInstant && "transition-none",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              data-code
              className="flex flex-col gap-1 border-t border-border p-3 pt-1"
            >
              <StrokeControl
                key={id}
                dataUrl={dataUrl}
                id={id}
                value={stroke}
                onChange={onStroke}
              />
              <div
                ref={codeBox}
                role="region"
                aria-label={code?.file.name ?? slug}
                tabIndex={0}
                className={cn(
                  "h-32 overflow-auto overscroll-contain rounded-xl border border-border bg-card p-4 font-mono text-sm leading-6 text-card-foreground [&_pre]:w-max [&_pre]:bg-transparent!",
                  focusRing,
                  "focus-visible:-outline-offset-2",
                )}
                {...(html
                  ? { dangerouslySetInnerHTML: { __html: html } }
                  : {
                      children: code && <pre>{code.file.code.trimEnd()}</pre>,
                    })}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
