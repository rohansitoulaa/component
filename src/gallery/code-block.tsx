import type { ReactNode } from "react";
import { CopyButton } from "@/library/copy-button/copy-button";

export type CodeFile = { name: string; code: string; html: string };
export type Language = "ts" | "js";

/** Short on a phone, so both switches fit in one row. */
function LanguageLabel({ name }: { name: string }) {
  return (
    <span>
      {name}
      <span className="max-sm:sr-only"> + Tailwind</span>
    </span>
  );
}

export const languages = [
  { value: "ts", label: <LanguageLabel name="TS" /> },
  { value: "js", label: <LanguageLabel name="JS" /> },
] satisfies { value: Language; label: ReactNode }[];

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
