import "server-only";
import { codeToHtml, type ShikiTransformer } from "shiki";

type Code = Parameters<NonNullable<ShikiTransformer["code"]>>[0];
type Child = Code["children"][number];

const getColor = (style: unknown) =>
  /(?<![\w-])color:([^;]+)/.exec(String(style))?.[1].toLowerCase();

/**
 * A long file has thousands of elements, which makes it slow to show. This
 * leaves out the ones around lines and around text in the plain colour, and
 * merges neighbours of one colour.
 */
const fewerElements: ShikiTransformer = {
  code(code) {
    const plain = getColor(this.pre.properties.style);
    const children: Child[] = [];

    function add(node: Child) {
      if (node.type === "element") {
        const color = getColor(node.properties.style);
        if (!color || color === plain) return node.children.forEach(add);
        node.properties = { style: `color:${color}` };
        // Space between two of one colour can take that colour too.
        const space = children.at(-1);
        const isSpace = space?.type === "text" && !space.value.trim();
        const last = children.at(isSpace ? -2 : -1);
        if (
          last?.type === "element" &&
          last.properties.style === node.properties.style
        ) {
          if (isSpace) last.children.push(children.pop() as typeof space);
          last.children.push(...node.children);
          return;
        }
      }
      const last = children.at(-1);
      if (node.type === "text" && last?.type === "text") {
        last.value += node.value;
      } else {
        children.push(node);
      }
    }

    code.children.forEach(add);
    code.children = children as typeof code.children;
  },
};

export function highlight(
  code: string,
  lang: "tsx" | "jsx" | "ts" | "js" | "css" | "bash",
) {
  return codeToHtml(code.trimEnd(), {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: "light-dark()",
    // These three are too faint on our cards.
    colorReplacements: {
      "github-light": { "#d73a49": "#cb2431", "#e36209": "#a84300" },
      "github-dark": { "#6a737d": "#8b949e" },
    },
    transformers: [fewerElements],
  });
}
