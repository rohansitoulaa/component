"use client";

import { useState } from "react";
import { SegmentedControl } from "@/library/segmented-control/segmented-control";
import {
  CodeBlock,
  languages,
  type CodeFile,
  type Language,
} from "./code-block";
import { switchClass } from "./styles";

export function FontCode({ code }: { code: Record<Language, CodeFile[]> }) {
  const [language, setLanguage] = useState<Language>("ts");
  return (
    <div className="flex min-w-0 flex-col items-start gap-4">
      <SegmentedControl
        label="Language"
        options={languages}
        value={language}
        onValueChange={(next) => setLanguage(next as Language)}
        bounce={0}
        className={switchClass}
      />
      <div className="flex w-full min-w-0 flex-col gap-4">
        {code[language].map((file) => (
          <CodeBlock key={file.name} file={file} />
        ))}
      </div>
    </div>
  );
}
