"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { ColorPicker } from "@/library/color-picker/color-picker";
import { Switch } from "@/library/switch/switch";
import type { Option, Options, OptionValue } from "@/registry/define";
import { focusRing, inputClass } from "./styles";

export type Values = Record<string, OptionValue>;

const presets = [
  { name: "Orange", value: "#c2410c" },
  { name: "Yellow", value: "#facc15" },
  { name: "Green", value: "#15803d" },
  { name: "Violet", value: "#7c3aed" },
];

/** Picked by hand, and not one of the theme's own. */
export function isCustomColor(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("#");
}

function toLabel(value: string) {
  return value[0].toUpperCase() + value.slice(1);
}

function ColorControl({
  id,
  label,
  themeColors,
  value,
  onChange,
}: {
  id: string;
  label: string;
  /** The first one is the colour before any change. */
  themeColors: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const swatches = [
    ...themeColors.map((color) => ({
      name: toLabel(color.replace(/var\(--|\)/g, "")),
      value: color,
    })),
    ...presets,
  ];
  const own =
    isCustomColor(value) && !swatches.some((swatch) => swatch.value === value);
  const chosen =
    own || swatches.some((swatch) => swatch.value === value)
      ? value
      : themeColors[0];

  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-1.5 pointer-coarse:-mx-2 pointer-coarse:gap-0"
    >
      {swatches.map((swatch) => (
        <button
          key={swatch.value}
          type="button"
          aria-label={swatch.name}
          title={swatch.name}
          aria-pressed={swatch.value === chosen}
          onClick={() => onChange(swatch.value)}
          style={{ backgroundColor: swatch.value }}
          className={cn(
            "relative size-7 shrink-0 cursor-pointer rounded-full border-4 border-card aria-pressed:border-2 aria-pressed:ring-2 aria-pressed:ring-foreground",
            // A finger gets 44 pixels, next to each other.
            "pointer-coarse:m-2 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2",
            focusRing,
          )}
        />
      ))}
      <ColorPicker
        id={id}
        size="sm"
        aria-label="Custom colour"
        title="Custom colour"
        value={own ? value : null}
        startFrom={chosen}
        onValueChange={(next) => next && onChange(next)}
        className={cn(
          "pointer-coarse:m-2",
          own &&
            "[&_[aria-haspopup]]:ring-2 [&_[aria-haspopup]]:ring-foreground",
        )}
      />
    </div>
  );
}

function Control({
  option,
  themeColors,
  value,
  onChange,
}: {
  option: Option;
  themeColors?: string[];
  value: OptionValue;
  onChange: (value: OptionValue) => void;
}) {
  const id = useId();
  const labelClass = "text-sm font-medium";

  if (option.type === "slider") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex justify-between gap-4">
          <label htmlFor={id} className={labelClass}>
            {option.label}
          </label>
          <span
            aria-hidden
            className="text-sm text-muted-foreground tabular-nums"
          >
            {value}
            {option.unit}
          </span>
        </div>
        <input
          id={id}
          type="range"
          min={option.min}
          max={option.max}
          step={option.step}
          value={Number(value)}
          aria-valuetext={`${value}${option.unit ?? ""}`}
          onChange={(event) => onChange(event.target.valueAsNumber)}
          className="h-6 pointer-coarse:h-11 w-full cursor-pointer accent-muted-foreground outline-none focus-visible:accent-foreground"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <label htmlFor={id} className={labelClass}>
        {option.label}
      </label>
      {option.type === "switch" && (
        <Switch id={id} checked={Boolean(value)} onCheckedChange={onChange} />
      )}
      {option.type === "select" && (
        <select
          id={id}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "cursor-pointer")}
        >
          {option.values.map((choice) => (
            <option key={choice} value={choice}>
              {toLabel(choice)}
            </option>
          ))}
        </select>
      )}
      {option.type === "color" && (
        <ColorControl
          id={id}
          label={option.label}
          themeColors={themeColors ?? [option.default]}
          value={String(value)}
          onChange={onChange}
        />
      )}
    </div>
  );
}

export function Customize({
  options,
  themeColors,
  values,
  onChange,
  onReset,
}: {
  options: Options;
  /** Offered next to the ready colours, when there is more than one. */
  themeColors?: string[];
  values: Values;
  onChange: (key: string, value: OptionValue) => void;
  onReset: () => void;
}) {
  return (
    <section
      aria-labelledby="customize"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="customize" className="text-lg font-medium">
          Customize
        </h2>
        <button
          type="button"
          onClick={onReset}
          className={cn(
            "h-9 pointer-coarse:h-11 cursor-pointer rounded-lg px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            focusRing,
          )}
        >
          Reset
        </button>
      </div>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {Object.entries(options).map(([key, option]) => (
          <Control
            key={key}
            option={option}
            themeColors={themeColors}
            value={values[key]}
            onChange={(value) => onChange(key, value)}
          />
        ))}
      </div>
    </section>
  );
}
