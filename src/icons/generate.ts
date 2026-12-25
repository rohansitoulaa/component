import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { format } from "prettier";
import { getPackages, toJavaScript } from "@/registry/source";
import { getSourcePage, type IconEntry } from "./data";
import type { Drawing, DrawingPart } from "./drawing";
import { getLicenceNames, getNoticeText, libraries } from "./licences";

/* Writes the file people copy: the drawing as JSX, then the same motion code
   the site itself runs, then the licences. */

export type Language = "ts" | "js";

let motionCode: string | undefined;

/** The hooks in one-pass.ts, without its imports. */
function getMotionCode() {
  if (!motionCode) {
    const file = path.join(process.cwd(), "src", "icons", "one-pass.ts");
    const text = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    motionCode = text
      .slice(text.indexOf("/** What an icon belongs to"))
      .replaceAll(/^export /gm, "");
  }
  return motionCode;
}

/** The component's name, such as BellRingIcon. No two icons share one. */
export function toComponentName({
  slug,
  library,
  style,
}: Pick<IconEntry, "slug" | "library" | "style">) {
  const words = slug
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
  const name = libraries[library].styles[style].prefix + words;
  // A name can't start with a digit.
  return /^\d/.test(name) ? `Icon${name}` : `${name}Icon`;
}

/** Writes parts as JSX and collects the poses they share. */
function writeParts(parts: Drawing["children"]) {
  /** The poses as code, with the name each one gets. */
  const variants = new Map<string, string>();
  const taken = new Map<string, number>();
  let usesId = false;

  function nameVariants(part: DrawingPart) {
    const code = JSON.stringify(part.variants);
    let name = variants.get(code);
    if (!name) {
      const count = (taken.get(part.tag) ?? 0) + 1;
      taken.set(part.tag, count);
      name = `${part.tag === "g" ? "group" : part.tag}Variants${count > 1 ? count : ""}`;
      variants.set(code, name);
    }
    return name;
  }

  function writeAttribute([name, value]: [string, string | number]) {
    const text = String(value);
    const link = text.match(/^url\(#(.+)\)$/)?.[1];
    if (name === "id" || link) {
      usesId = true;
      return name === "id"
        ? `id={\`\${id}-${text}\`}`
        : `${name}={\`url(#\${id}-${link})\`}`;
    }
    return `${name}=${JSON.stringify(text)}`;
  }

  function write(part: DrawingPart | string, isLed: boolean): string {
    if (typeof part === "string") return `{${JSON.stringify(part)}}`;
    const { attrs = {}, style, transition, children = [] } = part;
    const isMoving = Boolean(part.variants);
    const tag = isMoving ? `motion.${part.tag}` : part.tag;
    const props = [
      ...Object.entries(attrs).map(writeAttribute),
      ...(isMoving && !isLed ? ['initial="normal"', "animate={controls}"] : []),
      ...(isMoving ? [`variants={${nameVariants(part)}}`] : []),
      ...(transition ? [`transition={${JSON.stringify(transition)}}`] : []),
      ...(style ? [`style={${JSON.stringify(style)}}`] : []),
    ].join(" ");
    const inner = children.map((child) => write(child, isLed || isMoving));
    return inner.length > 0
      ? `<${tag} ${props}>${inner.join("\n")}</${tag}>`
      : `<${tag} ${props} />`;
  }

  const jsx = parts.map((part) => write(part, false)).join("\n");
  return { jsx, variants, usesId };
}

/** The part of the file that is this icon's alone. */
function writeTypeScript(
  entry: IconEntry,
  { svg, overflow, steps, children }: Drawing,
) {
  const { jsx, variants, usesId } = writeParts(children);
  const name = toComponentName(entry);
  const { library, style } = entry;
  const hooks = [
    "useCallback",
    "useEffect",
    ...(usesId ? ["useId"] : []),
    "useImperativeHandle",
    "useRef",
  ];
  const attributes = Object.entries({
    ...svg,
    ...(overflow && { overflow: "visible" }),
  }).map(([key, value]) => `${key}=${JSON.stringify(value)}`);

  const code = `"use client";

// ${entry.name} from ${libraries[library].name} (${getLicenceNames(library, style)}): ${getSourcePage(entry)}
import { motion, useAnimation, type Variants } from "motion/react";
import { ${hooks.join(", ")}, type ComponentProps, type RefObject } from "react";

${[...variants].map(([value, key]) => `const ${key}: Variants = ${value};`).join("\n\n")}
${steps ? `\nconst steps: Steps = ${JSON.stringify(steps)};\n` : ""}
export interface ${name}Props extends ComponentProps<"svg"> {
  /** Width and height. Classes such as size-5 win over it. */
  size?: number | string;
  /** Says what the icon means. Without it, screen readers skip the icon. */
  label?: string;
}

export function ${name}({ size = 24, label, ref, ...props }: ${name}Props) {
  const icon = useRef<SVGSVGElement>(null);${usesId ? "\n  const id = useId();" : ""}
  const { controls, play } = useOnePass(${steps ? "steps" : ""});
  usePlayFromHost(icon, play);
  useImperativeHandle(ref, () => icon.current as SVGSVGElement);

  return (
    <svg
      ref={icon}
      ${attributes.join("\n")}
      width={size}
      height={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      ${jsx}
    </svg>
  );
}
`;
  return format(code, { parser: "typescript" });
}

/**
 * What the types say, for a JavaScript file. Without it, a TypeScript project
 * that imports the file would have to give every prop.
 */
const propTypes = `/**
 * @param {import("react").ComponentProps<"svg"> & {
 *   size?: number | string,
 *   label?: string,
 * }} props
 * \`size\` is the width and height, though classes such as size-5 win over
 * it. \`label\` says what the icon means. Without it, screen readers skip
 * the icon.
 */
`;

async function writeJavaScript(typescript: string) {
  const code = await toJavaScript(typescript);
  return code.replace(/^export function /m, `${propTypes}$&`);
}

const endings = new Map<string, Promise<string>>();

/** The motion code and the licences, the same in every file of a style. */
function getEnding(library: string, style: string, language: Language) {
  const key = `${library} ${style} ${language}`;
  let ending = endings.get(key);
  if (!ending) {
    const code = `${getMotionCode()}
/*
${getNoticeText(library, style)}
*/
`;
    ending =
      language === "js"
        ? toJavaScript(code)
        : format(code, { parser: "typescript" });
    endings.set(key, ending);
  }
  return ending;
}

/**
 * One self-contained file that draws and plays the icon, in two parts that
 * belong under each other: its own and the one it shares with its style.
 */
export async function generateIcon(
  entry: IconEntry,
  drawing: Drawing,
  language: Language,
) {
  const source = await writeTypeScript(entry, drawing);
  return {
    component: toComponentName(entry),
    own: language === "js" ? await writeJavaScript(source) : source,
    ending: await getEnding(entry.library, entry.style, language),
    packages: getPackages(source),
  };
}
