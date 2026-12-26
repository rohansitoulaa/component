import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { registryName, siteUrl } from "@/site";
import { findEntry } from "./catalog";
import { getFolder } from "./item";
import { templateKinds } from "./define-template";
import { getSiteHref } from "./preview";
import { getImports } from "./source";
import type { TemplateEntry } from "./templates";
import { getCssVars, getThemes } from "./tokens";

/** A new project with the template in it. */
export function getInitCommand({
  name,
  kind = "website",
}: Pick<TemplateEntry, "name" | "kind">) {
  return `npx shadcn@latest init ${siteUrl}/r/${name}.json -t next -n ${templateKinds[kind].folder} -d`;
}

const library = /@\/library\/([\w-]+)\/\1/g;
const shared = /^@\/templates\/shared\/(.+)$/;

/** Points imports at where components and shared files are installed. */
function toInstalled(code: string) {
  return code
    .replaceAll("@/templates/shared/", "@/")
    .replaceAll(library, (specifier, name: string) => {
      const entry = findEntry(name);
      if (!entry) throw new Error(`${specifier} isn't in the library`);
      return `@/components/${getFolder(entry)}/${name}`;
    });
}

type TemplateFile = {
  /** Its place in `install/` or in the shared folder, which is the target. */
  file: string;
  /** Where it is here. */
  source: string;
  code: string;
};

const templatesFolder = path.join(process.cwd(), "src", "templates");

/** The files in a folder of `src/templates`, sorted. */
async function readFolder(name: string): Promise<TemplateFile[]> {
  const folder = path.join(templatesFolder, name);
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
      return {
        file,
        source: `src/templates/${name}/${file}`,
        code: text.replaceAll("\r\n", "\n"),
      };
    }),
  );
}

/** The template's own files, and the shared ones that something imports. */
async function readFiles(template: string) {
  const [own, others] = await Promise.all([
    readFolder(`${template}/install`),
    readFolder("shared"),
  ]);
  const files = [...own];

  // Grows while it runs: a shared file can import another one.
  for (const { file, source, code } of files) {
    const isShared = !own.some((one) => one.source === source);
    for (const specifier of getImports(code)) {
      const target = isShared
        ? specifier.startsWith(".") &&
          path.posix.join(path.posix.dirname(file), specifier)
        : shared.exec(specifier)?.[1];
      if (!target) continue;
      const found = others.find(
        (one) => one.file.replace(/\.tsx?$/, "") === target,
      );
      if (!found) throw new Error(`${source}: ${specifier} isn't shared`);
      if (files.includes(found)) continue;
      if (own.some((one) => one.file === found.file)) {
        throw new Error(`${template}: ${found.file} is there twice`);
      }
      files.push(found);
    }
  }
  return files.sort((a, b) => a.file.localeCompare(b.file, "en"));
}

/** The components it imports. Those bring their own along. */
function getUsed(files: TemplateFile[]) {
  const names = files.flatMap(({ source, code }) =>
    getImports(code).flatMap((specifier) => {
      const [, name] = /^@\/library\/([\w-]+)\/\1$/.exec(specifier) ?? [];
      if (name) return name;
      if (/^(\.|node:|(next|react)(\/|$))/.test(specifier)) return [];
      // Next.js brings the mark of a file that has to stay on the server.
      if (specifier === "server-only") return [];
      if (shared.test(specifier) || specifier === "@/lib/utils") return [];
      throw new Error(`${source}: ${specifier} is not installed with it`);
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
    files: files.map(({ file, source, code }) => ({
      path: source,
      ...getPlace(file),
      content: toInstalled(code),
    })),
    cssVars: await getCssVars(undefined, template.demos[0].theme),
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
    if (!found) throw new Error(`${name}: ${typeFile} isn't installed`);
    return { file: found.file, code: toInstalled(found.code) };
  });
}

/** The names of the sections it is made of. */
export async function getTemplateSections(template: TemplateEntry) {
  return getUsed(await readFiles(template.name));
}

/** The page an agent reads before making a site with it. */
export async function getTemplateMarkdown(template: TemplateEntry) {
  const { name, title, mainFile, kind = "website" } = template;
  const { questions = [], guides = [], states = [] } = template;
  const words = templateKinds[kind];
  const [files, types, themes] = await Promise.all([
    readFiles(name),
    readTypeFiles(template),
    getThemes(),
  ]);
  const steps = template.steps.map((step) =>
    step
      .replaceAll("{magpie}", siteUrl)
      .replaceAll("{themes}", themes.join(", ")),
  );
  const sections = [
    `# ${title}`,
    template.description,
    `Category: Templates. Version ${template.version}, updated ${template.updated}. Tags: ${template.tags.join(", ")}.`,
    "## When to use",
    list(template.whenToUse),
    "## When not to use",
    list(template.whenNotToUse),
    "## Install",
    words.install,
    `\`\`\`bash\n${getInitCommand(template)}\n\`\`\``,
    `In a project that already exists, \`npx shadcn@latest add ${siteUrl}/r/${name}.json\` asks before it replaces each file. Say no to anything ${words.owner} has changed. With the \`@${registryName}\` registry in \`components.json\` (see ${siteUrl}/llms.txt), \`@${registryName}/${name}\` is the same.`,
    ...(questions.length > 0
      ? [
          "## Ask first",
          "All at once, before the first change. What nobody can answer is taken out where the notes say it can be. Anything else stays as it is in the example. The build finds much of that and not all, so write down what is still open.",
          questions
            .map((question, index) => `${index + 1}. ${question}`)
            .join("\n"),
        ]
      : []),
    "## Order of work",
    steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    list(template.notes),
    ...guides.flatMap(({ title, text }) => [`## ${title}`, text]),
    "## Examples",
    list(
      template.demos.map(
        (demo, index) =>
          `${demo.title}, theme \`${demo.theme}\`: ${siteUrl}${getSiteHref(name, demo.pages[0].path)}${index === 0 ? "" : `?demo=${demo.name}`}`,
      ),
    ),
    ...(states.length > 0
      ? [
          "## States",
          "Add `?state=` to the address of a page above to see it in one.",
          list(states.map(({ name, title }) => `\`${name}\` ${title}`)),
        ]
      : []),
    "## Pages",
    list(
      template.demos[0].pages.map(({ path, title }) => `\`${path}\` ${title}`),
    ),
    `## The type of ${mainFile}`,
    ...types.map(
      ({ file, code }) => `\`\`\`ts\n// ${file}\n${code.trim()}\n\`\`\``,
    ),
    `## ${words.parts} in it`,
    list(
      getUsed(files).map(
        (used) => `[${findEntry(used)?.title}](${siteUrl}/r/${used}.md)`,
      ),
    ),
  ];
  return `${sections.join("\n\n")}\n`;
}
