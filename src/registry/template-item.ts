import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { registryName, siteUrl } from "@/site";
import { findEntry } from "./catalog";
import { getFolder } from "./item";
import { getImports } from "./source";
import type { TemplateEntry } from "./templates";
import { getCssVars } from "./tokens";

/** A new project with the template in it. */
export function getInitCommand(name: string) {
  return `npx shadcn@latest init ${siteUrl}/r/${name}.json -t next -n client-site -d`;
}

const library = /@\/library\/([\w-]+)\/\1/g;

/** Points imports of components at where those are installed. */
function toInstalled(code: string) {
  return code.replaceAll(library, (specifier, name: string) => {
    const entry = findEntry(name);
    if (!entry) throw new Error(`${specifier} isn't in the library`);
    return `@/components/${getFolder(entry)}/${name}`;
  });
}

/** The files as they are installed. Their place in `install/` is the target. */
async function readFiles(template: string) {
  const folder = path.join(
    process.cwd(),
    "src",
    "templates",
    template,
    "install",
  );
  const found = await readdir(folder, { recursive: true, withFileTypes: true });
  const files = found
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const full = path.join(entry.parentPath, entry.name);
      return path.relative(folder, full).replaceAll("\\", "/");
    })
    .sort();
  return Promise.all(
    files.map(async (file) => {
      const text = await readFile(path.join(folder, file), "utf8");
      return { file, code: text.replaceAll("\r\n", "\n") };
    }),
  );
}

/** The components it imports. Those bring their own along. */
function getUsed(files: { file: string; code: string }[]) {
  const names = files.flatMap(({ file, code }) =>
    getImports(code).flatMap((specifier) => {
      const [, name] = /^@\/library\/([\w-]+)\/\1$/.exec(specifier) ?? [];
      if (name) return name;
      if (/^(\.|(next|react)(\/|$))/.test(specifier)) return [];
      throw new Error(`${file}: ${specifier} is not installed with it`);
    }),
  );
  return [...new Set(names)].sort();
}

function getPlace(file: string) {
  const [folder, ...rest] = file.split("/");
  const inside = rest.join("/");
  if (folder === "components") {
    return { type: "registry:component", target: `@components/${inside}` };
  }
  if (folder === "lib") {
    return { type: "registry:lib", target: `@lib/${inside}` };
  }
  if (/(^|\/)(page|layout)\.tsx$/.test(file)) {
    return { type: "registry:page", target: file };
  }
  return {
    type: "registry:file",
    // The root of the project, also when the app is in `src`.
    target: folder === "app" ? file : `~/${file}`,
  };
}

/** What `shadcn init` and `shadcn add` download. */
export async function getTemplateItem(template: TemplateEntry) {
  const { name, title, description, version, added, updated } = template;
  const files = await readFiles(name);
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:block",
    title,
    description,
    registryDependencies: getUsed(files).map(
      (used) => `${siteUrl}/r/${used}.json`,
    ),
    files: files.map(({ file, code }) => ({
      path: `src/templates/${name}/install/${file}`,
      ...getPlace(file),
      content: toInstalled(code),
    })),
    cssVars: await getCssVars(),
    css: {
      "@layer base": {
        body: { "font-family": "var(--font-text)" },
        "h1, h2, h3": {
          "font-family": "var(--font-heading-site, var(--font-text))",
        },
      },
    },
    docs: template.nextSteps,
    categories: ["Templates"],
    meta: {
      version,
      added,
      updated,
      tags: template.tags,
      whenToUse: template.whenToUse,
      whenNotToUse: template.whenNotToUse,
      page: `${siteUrl}/r/${name}.md`,
    },
  };
}

/** What a search lists. */
export function getTemplateSummary(template: TemplateEntry) {
  const { name, title, description, version, updated, tags } = template;
  return {
    name,
    type: "registry:block",
    title,
    description,
    categories: ["Templates"],
    meta: { version, updated, tags, page: `${siteUrl}/r/${name}.md` },
  };
}

function list(items: readonly string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

/** The type of the one file to change. */
export async function readTypeFiles({ name, typeFiles }: TemplateEntry) {
  const files = await readFiles(name);
  return typeFiles.map((typeFile) => {
    const found = files.find(({ file }) => file === typeFile);
    if (!found) throw new Error(`${name}: ${typeFile} isn't in install/`);
    return found;
  });
}

/** The names of the sections it is made of. */
export async function getTemplateSections(template: TemplateEntry) {
  return getUsed(await readFiles(template.name));
}

/** The page an agent reads before making a site with it. */
export async function getTemplateMarkdown(template: TemplateEntry) {
  const { name, title, mainFile, work } = template;
  const [files, types] = await Promise.all([
    readFiles(name),
    readTypeFiles(template),
  ]);
  const sections = [
    `# ${title}`,
    template.description,
    `Category: Templates. Version ${template.version}, updated ${template.updated}. Tags: ${template.tags.join(", ")}.`,
    "## When to use",
    list(template.whenToUse),
    "## When not to use",
    list(template.whenNotToUse),
    "## Install",
    "A new site, from an empty folder:",
    `\`\`\`bash\n${getInitCommand(name)}\n\`\`\``,
    `In a project that already exists, \`npx shadcn@latest add ${siteUrl}/r/${name}.json\` asks before it replaces each file. Say no to anything the client has changed. With the \`@${registryName}\` registry in \`components.json\` (see ${siteUrl}/llms.txt), \`@${registryName}/${name}\` is the same.`,
    "## Order of work",
    `1. \`${mainFile}\`: ${work.facts}\n2. Photos: put the client's own in \`public/photos\` and use their paths.\n3. Look: \`look\` in \`${mainFile}\`, the font in \`lib/fonts.ts\`, the colours in \`app/globals.css\`.\n4. The form: ${work.form}\n5. \`npm run build\`. It lists what is still from the example. Go on until the list is empty.`,
    list(template.notes),
    "## Pages",
    list(template.pages.map(({ path, title }) => `\`${path}\` ${title}`)),
    `## The type of ${mainFile}`,
    ...types.map(
      ({ file, code }) => `\`\`\`ts\n// ${file}\n${code.trim()}\n\`\`\``,
    ),
    "## Sections in it",
    list(
      getUsed(files).map(
        (used) => `[${findEntry(used)?.title}](${siteUrl}/r/${used}.md)`,
      ),
    ),
  ];
  return `${sections.join("\n\n")}\n`;
}
