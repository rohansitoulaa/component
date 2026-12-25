"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { Switch } from "@/library/switch/switch";
import type { Option, Options, OptionValue } from "@/registry/define";
import { focusRing, inputClass } from "./styles";

export type Values = Record<string, OptionValue>;

const swatches = [
  { name: "Primary", value: "var(--primary)" },
  { name: "Foreground", value: "var(--foreground)" },
  { name: "Destructive", value: "var(--destructive)" },
];

function toLabel(value: string) {
  return value[0].toUpperCase() + value.slice(1);
}

function ColorControl({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const custom = value.startsWith("#");

  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      {swatches.map((swatch) => (
        <button
          key={swatch.value}
          type="button"
          aria-label={swatch.name}
          title={swatch.name}
          aria-pressed={swatch.value === value}
          onClick={() => onChange(swatch.value)}
          style={{ backgroundColor: swatch.value }}
          className={cn(
            "size-8 cursor-pointer rounded-full border-4 border-card aria-pressed:border-2 aria-pressed:ring-2 aria-pressed:ring-foreground",
            focusRing,
          )}
        />
      ))}
      <input
        id={id}
        type="color"
        aria-label="Custom colour"
        title="Custom colour"
        value={custom ? value : "#888888"}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-12 cursor-pointer rounded-md border border-input bg-card p-1 outline-none focus:border-foreground"
      />
    </div>
  );
}

function Control({
  option,
  value,
  onChange,
}: {
  option: Option;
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
          className="h-6 w-full cursor-pointer accent-muted-foreground outline-none focus-visible:accent-foreground"
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-10 items-center justify-between gap-4">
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
          value={String(value)}
          onChange={onChange}
        />
      )}
    </div>
  );
}

export function Customize({
  options,
  values,
  onChange,
  onReset,
}: {
  options: Options;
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
            "h-9 cursor-pointer rounded-lg px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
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
            value={values[key]}
            onChange={(value) => onChange(key, value)}
          />
        ))}
      </div>
    </section>
  );
}
