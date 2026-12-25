"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "@/library/copy-button/copy-button";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import type { Options } from "@/registry/define";
import type { Heights } from "@/registry/pictures";
import type { ThemeUse } from "@/registry/source";
import { Customize, isCustomColor, type Values } from "./customize";
import { Demo } from "./demo";
import { Panels } from "./panels";
import { SectionPreview } from "./section-preview";
import { switchClass } from "./styles";

export type CodeFile = { name: string; code: string; html: string };
export type Language = "ts" | "js";
type View = "preview" | "code";

const views = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
] satisfies { value: View; label: string }[];

const languages = [
  { value: "ts", label: <LanguageLabel name="TS" /> },
  { value: "js", label: <LanguageLabel name="JS" /> },
] satisfies { value: Language; label: ReactNode }[];

/** Short on a phone, so both switches fit in one row. */
function LanguageLabel({ name }: { name: string }) {
  return (
    <span>
      {name}
      <span className="max-sm:sr-only"> + Tailwind</span>
    </span>
  );
}

/** Today's --radius, in pixels. */
const themeRadius = 6;

const tokenNames = ["primary", "secondary", "destructive", "foreground"];
const isToken = (value: string) => tokenNames.includes(value);

/** Black or white, whichever stands out more. One of them always reaches 4.5:1. */
function getTextOn(color: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const part = parseInt(color.slice(start, start + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return (light + 0.05) ** 2 > 1.05 * 0.05 ? "#000000" : "#ffffff";
}

/**
 * Keeps the preview as tall as it has been, so the controls below stay where
 * they are when it shrinks. When a control makes it taller, the page scrolls
 * along, so that control stays under the finger. A section in a frame does the
 * same by itself.
 */
function useSteadyControls(
  preview: RefObject<HTMLElement | null>,
  changedAt: RefObject<number>,
) {
  useEffect(() => {
    const element = preview.current;
    if (!element) return;
    let width = 0;
    let tallest = 0;
    const observer = new ResizeObserver(() => {
      // Not displayed while the code is shown.
      if (!element.offsetWidth) return;
      if (element.offsetWidth !== width) {
        width = element.offsetWidth;
        element.style.minHeight = "";
        tallest = element.offsetHeight;
        element.style.minHeight = `${tallest}px`;
        return;
      }
      const grown = element.offsetHeight - tallest;
      if (grown <= 0) return;
      tallest += grown;
      element.style.minHeight = `${tallest}px`;
      if (performance.now() - changedAt.current < 500) scrollBy(0, grown);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [preview, changedAt]);
}

export function CodeBlock({ file }: { file: CodeFile }) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <figcaption className="flex items-center justify-between gap-4 border-b border-border py-2 pr-2 pl-4 font-mono text-sm">
        <span className="min-w-0 wrap-anywhere">{file.name}</span>
        <CopyButton value={file.code} size="sm" variant="ghost" />
      </figcaption>
      <div
        role="region"
        aria-label={file.name}
        tabIndex={0}
        className="max-h-144 overflow-auto p-4 text-sm leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_pre]:w-max [&_pre]:bg-transparent!"
        dangerouslySetInnerHTML={{ __html: file.html }}
      />
    </figure>
  );
}

export function Workbench({
  name,
  section,
  options: own = {},
  theme,
  code,
  usage,
}: {
  name: string;
  /** For a page section, which is shown in a frame. */
  section?: { title: string; fillsScreen: boolean; heights?: Heights };
  options?: Options;
  theme: ThemeUse;
  code: Record<Language, CodeFile[]>;
  /** Shown under the code. */
  usage: Record<Language, ReactNode>;
}) {
  const [view, setView] = useState<View>("preview");
  const [language, setLanguage] = useState<Language>("ts");
  /** Only what was changed. */
  const [changes, setChanges] = useState<Values>({});
  const preview = useRef<HTMLDivElement>(null);
  /** When a control last changed the preview. */
  const changedAt = useRef(-Infinity);
  useSteadyControls(preview, changedAt);
  const keepSteady = () => {
    changedAt.current = performance.now();
  };

  // A choice between theme colours becomes part of the colour control.
  const fill = Object.keys(own).find((key) => {
    const option = own[key];
    return option.type === "select" && option.values.every(isToken);
  });
  const { color: ownColor, ...rest } = own;
  const others = Object.fromEntries(
    Object.entries(rest).filter(([key]) => key !== fill),
  );
  const custom = isCustomColor(changes.color) ? changes.color : undefined;
  const ownValues: Values = Object.fromEntries(
    Object.entries(own).map(([key, option]) => [
      key,
      changes[key] ?? option.default,
    ]),
  );
  if (fill && changes.color && !custom) {
    ownValues[fill] = String(changes.color).slice("var(--".length, -1);
  }

  // The colour goes to the look or the fill that is chosen.
  const looks = Object.values(ownValues);
  const accent = looks.includes("outline")
    ? "card"
    : (tokenNames.find((token) => looks.includes(token)) ?? theme.accent);
  // A component's own colour or radius takes the place of the shared one.
  const sharesColor = !!accent && !!theme.accent && !("color" in own);
  const sharesRadius = theme.radius && !("radius" in own);
  const options: Options = {
    ...(ownColor && { color: ownColor }),
    ...(sharesColor && {
      color: { type: "color", label: "Colour", default: `var(--${accent})` },
    }),
    ...(sharesRadius && {
      radius: {
        type: "slider",
        label: "Corner radius",
        min: 4,
        max: 24,
        step: 1,
        default: themeRadius,
        unit: "px",
      },
    }),
    ...others,
  };
  const fillOption = fill ? own[fill] : undefined;
  const themeColors =
    fillOption?.type === "select"
      ? [
          fillOption.default,
          ...fillOption.values.filter((value) => value !== fillOption.default),
        ].map((token) => `var(--${token})`)
      : undefined;

  const tokens: Record<string, string> = {};
  if (sharesColor && custom) {
    const text =
      accent === "foreground" ? "--background" : `--${accent}-foreground`;
    tokens[`--${accent}`] = custom;
    tokens[text] = getTextOn(custom);
    if (accent === "card") {
      // The hover fill keeps the label of the card readable.
      tokens["--accent"] =
        `color-mix(in oklab, ${custom} 90%, ${tokens[text] === "#ffffff" ? "black" : "white"})`;
      tokens["--accent-foreground"] = tokens[text];
    } else {
      tokens["--accent"] = `color-mix(in oklab, ${custom} 16%, var(--card))`;
    }
  }
  if (sharesRadius && changes.radius !== undefined) {
    tokens["--radius"] = `${changes.radius}px`;
  }
  const defaults = Object.fromEntries(
    Object.entries(options).map(([key, option]) => [key, option.default]),
  );
  const css = Object.entries(tokens)
    .map(([token, value]) => `${token}:${value}`)
    .join(";");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <SegmentedControl
          label="View"
          options={views}
          value={view}
          onValueChange={(next) => setView(next as View)}
          bounce={0}
          className={switchClass}
        />
        {/* Always in the row, so the row keeps its height. */}
        <SegmentedControl
          label="Language"
          options={languages}
          value={language}
          onValueChange={(next) => setLanguage(next as Language)}
          bounce={0}
          className={cn(
            switchClass,
            "transition-[opacity,visibility] duration-180 ease-out motion-reduce:transition-none",
            view !== "code" && "invisible opacity-0",
          )}
        />
      </div>
      <Panels
        shown={view}
        panels={{
          preview: (
            <>
              {section ? (
                <SectionPreview
                  name={name}
                  {...section}
                  options={own}
                  state={{ values: ownValues, tokens }}
                  changedAt={changedAt}
                />
              ) : (
                <div
                  ref={preview}
                  className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl border border-border bg-card p-4 text-card-foreground"
                >
                  {/* Lists that open outside the preview follow too. */}
                  {css && (
                    <style>{`[data-preview],[data-base-ui-portal]{${css}}`}</style>
                  )}
                  <div data-preview className="contents">
                    <Demo name={name} values={ownValues} />
                  </div>
                </div>
              )}
              {Object.keys(options).length > 0 && (
                <Customize
                  options={options}
                  themeColors={themeColors}
                  values={{ ...defaults, ...changes }}
                  onChange={(key, value) => {
                    keepSteady();
                    setChanges((current) => ({ ...current, [key]: value }));
                  }}
                  onReset={() => {
                    keepSteady();
                    setChanges({});
                  }}
                />
              )}
            </>
          ),
          code: (
            <Panels
              shown={language}
              panels={Object.fromEntries(
                languages.map(({ value }) => [
                  value,
                  <>
                    {code[value].map((file) => (
                      <CodeBlock key={file.name} file={file} />
                    ))}
                    <div className="pt-6">{usage[value]}</div>
                  </>,
                ]),
              )}
            />
          ),
        }}
      />
    </div>
  );
}
