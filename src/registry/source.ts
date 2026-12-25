import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { format } from "prettier";
import { blankSourceFile } from "ts-blank-space";
import ts from "typescript";
import packageJson from "../../package.json";

const libraryDir = path.join(process.cwd(), "src", "library");

async function read(file: string) {
  const text = await readFile(path.join(libraryDir, file), "utf8");
  return text.replaceAll("\r\n", "\n");
}

/** Where a component is installed, inside `components/`. */
export type Folder = "ui" | "sections";

/** Points imports of other components at where those are installed. */
function toInstalled(code: string) {
  return code.replaceAll(/"@\/library\/([\w-]+)\/\1"/g, '"@/components/ui/$1"');
}

/** The component as it is installed. */
export async function readSource(name: string) {
  return toInstalled(await read(`${name}/${name}.tsx`));
}

/** The usage example, importing from where the components are installed. */
export async function readUsage(name: string, folder: Folder = "ui") {
  const usage = await read(`${name}/usage.tsx`);
  return toInstalled(
    usage.replaceAll(`"./${name}"`, `"@/components/${folder}/${name}"`),
  );
}

export function readDemo(name: string) {
  return read(`${name}/demo.tsx`);
}

export type ThemeUse = {
  /** The token its main colour comes from. */
  accent?: "primary" | "secondary" | "destructive" | "foreground";
  /** Whether its corners follow --radius. */
  radius: boolean;
};

/**
 * Which shared controls have something to change, read from the classes. For a
 * section, `source` is its own followed by those of the components in it.
 */
export function getThemeUse(source: string, demo: string): ThemeUse {
  const [own, shown] = [source, demo].map((code) =>
    code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""),
  );
  const find = (code: string) => {
    if (/-primary(?![-\w])/.test(code)) return "primary";
    return (["foreground", "secondary", "destructive"] as const).find((token) =>
      new RegExp(`\\bbg-${token}(?![-\\w/])`).test(code),
    );
  };
  return {
    // Some components only hold what the demo puts in them.
    accent: find(own) ?? find(shown),
    radius: /\brounded-(?:\w+-)?(?:sm|md|lg|xl|\dxl)\b|var\(--radius\)/.test(
      own,
    ),
  };
}

export function readUtils() {
  return readFile(path.join(process.cwd(), "src", "lib", "utils.ts"), "utf8");
}

function parse(source: string) {
  // A .tsx file name makes the parser accept JSX.
  return ts.createSourceFile(
    "component.tsx",
    source,
    ts.ScriptTarget.ESNext,
    true,
    ts.ScriptKind.TSX,
  );
}

/** Removes the types and leaves everything else as written. */
export function toJavaScript(source: string) {
  const file = parse(source);
  const blanked = blankSourceFile(file, (node) => {
    throw new Error(`Can't turn this into JavaScript: ${node.getText(file)}`);
  });
  return format(blanked, { parser: "babel" });
}

/** Everything the source imports, re-exports or loads with import(). */
export function getImports(source: string) {
  const imports: string[] = [];

  function visit(node: ts.Node) {
    const specifier =
      ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
        ? node.moduleSpecifier
        : ts.isCallExpression(node) &&
            node.expression.kind === ts.SyntaxKind.ImportKeyword
          ? node.arguments[0]
          : undefined;
    if (specifier && ts.isStringLiteralLike(specifier)) {
      imports.push(specifier.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(parse(source));
  return imports;
}

/** The library components an installed source imports, by name. */
export function getComponents(source: string) {
  const names = getImports(source).flatMap(
    (specifier) => /^@\/components\/ui\/([\w-]+)$/.exec(specifier)?.[1] ?? [],
  );
  return [...new Set(names)];
}

/**
 * The npm packages the source imports, at the versions tested here. Those of
 * the components it uses come with those components.
 */
export function getPackages(source: string) {
  const versions: Record<string, string> = packageJson.dependencies;
  const packages = getImports(source)
    .filter((specifier) => {
      if (specifier === "@/lib/utils") return false;
      if (/^@\/components\/ui\/[\w-]+$/.test(specifier)) return false;
      if (/^(\.|@\/)/.test(specifier)) {
        throw new Error(`${specifier} is not installed with the component`);
      }
      return !/^(react|react-dom|next)(\/|$)/.test(specifier);
    })
    .map((specifier) =>
      specifier
        .split("/")
        .slice(0, specifier.startsWith("@") ? 2 : 1)
        .join("/"),
    );
  return [...new Set(packages)].map((name) => {
    if (!versions[name]) throw new Error(`${name} is not a dependency`);
    return `${name}@${versions[name]}`;
  });
}

export type Prop = {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
};

/**
 * Reads the props table from the source: the members of `<Component>Props`,
 * their doc comments, and the defaults in the component's parameters.
 */
export function getProps(name: string, source: string) {
  const file = parse(source);
  const component = name
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
  const defaults = new Map<string, string>();
  const props: Prop[] = [];
  let hasFunction = false;
  let element: string | undefined;
  let omitted: string[] = [];

  for (const node of file.statements) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === component) {
      hasFunction = true;
      const pattern = node.parameters[0]?.name;
      if (pattern && ts.isObjectBindingPattern(pattern)) {
        for (const item of pattern.elements) {
          if (item.initializer) {
            const key = (item.propertyName ?? item.name).getText(file);
            defaults.set(key, item.initializer.getText(file));
          }
        }
      }
    }
    if (
      ts.isInterfaceDeclaration(node) &&
      node.name.text === `${component}Props`
    ) {
      // Such as `extends Omit<ComponentProps<"button">, "onClick">`.
      const parents = node.heritageClauses
        ?.map((clause) => clause.getText(file))
        .join(" ");
      [element, ...omitted] = [...(parents ?? "").matchAll(/"([\w-]+)"/g)].map(
        ([, text]) => text,
      );

      for (const member of node.members) {
        if (!ts.isPropertySignature(member) || !member.type) continue;
        const comment = ts
          .getJSDocCommentsAndTags(member)
          .map((doc) => ts.getTextOfJSDocComment(doc.comment))
          .join(" ");
        props.push({
          name: member.name.getText(file),
          type: member.type.getText(file).replaceAll(/\s+/g, " "),
          required: !member.questionToken,
          description: comment,
        });
      }
    }
  }

  if (!hasFunction) {
    throw new Error(`${name}: export a function named ${component}`);
  }
  if (props.length === 0) {
    throw new Error(`${name}: export an interface named ${component}Props`);
  }
  return {
    element,
    /** Attributes of the element that the component doesn't take. */
    omitted: omitted.filter((key) => !props.some((prop) => prop.name === key)),
    props: props.map((prop) => ({ ...prop, default: defaults.get(prop.name) })),
  };
}
