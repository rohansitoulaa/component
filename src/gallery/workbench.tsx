"use client";

import { useState } from "react";
import { CopyButton } from "@/library/copy-button/copy-button";
import type { Options } from "@/registry/define";
import { Customize, type Values } from "./customize";
import { Demo } from "./demo";
import { Segmented } from "./segmented";

export type CodeFile = { name: string; code: string; html: string };
export type Language = "ts" | "js";

const views = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
] as const;

const languages = [
  { value: "ts", label: "TS + Tailwind" },
  { value: "js", label: "JS + Tailwind" },
] as const;

function getDefaults(options: Options): Values {
  return Object.fromEntries(
    Object.entries(options).map(([key, option]) => [key, option.default]),
  );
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
  options = {},
  code,
}: {
  name: string;
  options?: Options;
  code: Record<Language, CodeFile[]>;
}) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [language, setLanguage] = useState<Language>("ts");
  const [values, setValues] = useState(() => getDefaults(options));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="View"
          value={view}
          choices={views}
          onChange={setView}
        />
        {view === "code" && (
          <Segmented
            label="Language"
            value={language}
            choices={languages}
            onChange={setLanguage}
          />
        )}
      </div>
      {view === "preview" ? (
        <>
          <div className="flex min-h-80 items-center justify-center overflow-hidden rounded-xl border border-border bg-card p-4 text-card-foreground">
            <Demo name={name} values={values} />
          </div>
          {Object.keys(options).length > 0 && (
            <Customize
              options={options}
              values={values}
              onChange={(key, value) =>
                setValues((current) => ({ ...current, [key]: value }))
              }
              onReset={() => setValues(getDefaults(options))}
            />
          )}
        </>
      ) : (
        code[language].map((file) => <CodeBlock key={file.name} file={file} />)
      )}
    </div>
  );
}
