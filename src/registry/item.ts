import "server-only";
import { registryName, siteUrl } from "@/site";
import type { Entry } from "./catalog";
import { getPackages, getProps, readSource, readUsage } from "./source";
import { getCssVars } from "./tokens";

export function getInstallCommand(name: string) {
  return `npx shadcn@latest add ${siteUrl}/r/${name}.json`;
}

export function getCategories({ category, subCategory }: Entry) {
  return subCategory ? [category, subCategory] : [category];
}

/** What `shadcn add` downloads. */
export async function getRegistryItem(entry: Entry) {
  const source = await readSource(entry.name);
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: entry.name,
    type: "registry:ui",
    title: entry.title,
    description: entry.description,
    dependencies: getPackages(source),
    files: [
      {
        path: `src/library/${entry.name}/${entry.name}.tsx`,
        type: "registry:ui",
        target: `@ui/${entry.name}.tsx`,
        content: source,
      },
    ],
    cssVars: await getCssVars(source),
    categories: getCategories(entry),
    meta: {
      version: entry.version,
      added: entry.added,
      updated: entry.updated,
      tags: entry.tags,
      whenToUse: entry.whenToUse,
      whenNotToUse: entry.whenNotToUse,
      options: entry.options,
      page: `${siteUrl}/r/${entry.name}.md`,
    },
  };
}

function list(items: readonly string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function cell(text: string) {
  return text.replaceAll("|", "\\|");
}

/** The page an agent reads before choosing and installing a component. */
export async function getMarkdown(entry: Entry) {
  const source = await readSource(entry.name);
  const usage = await readUsage(entry.name);
  const { props, element, omitted } = getProps(entry.name, source);
  const packages = getPackages(source);

  const rows = props.map(
    (prop) =>
      `| \`${prop.name}\`${prop.required ? " (required)" : ""} | \`${cell(prop.type)}\` | ${
        prop.default ? `\`${cell(prop.default)}\`` : ""
      } | ${cell(prop.description)} |`,
  );

  const sections = [
    `# ${entry.title}`,
    entry.description,
    `Category: ${getCategories(entry).join(" > ")}. Version ${entry.version}, updated ${entry.updated}. Tags: ${entry.tags.join(", ")}.`,
    "## When to use",
    list(entry.whenToUse),
    "## When not to use",
    list(entry.whenNotToUse),
    "## Install",
    `\`\`\`bash\n${getInstallCommand(entry.name)}\n\`\`\``,
    `Adds \`components/ui/${entry.name}.tsx\` and any theme tokens the project is missing.${
      packages.length > 0 ? ` Installs ${packages.join(", ")}.` : ""
    } Needs React 19.2, Tailwind CSS 4 and the \`cn\` helper that \`shadcn init\` creates.`,
    `With the \`@${registryName}\` registry in \`components.json\` (see ${siteUrl}/llms.txt), \`npx shadcn@latest add @${registryName}/${entry.name}\` does the same.`,
    "## Usage",
    `\`\`\`tsx\n${usage.trim()}\n\`\`\``,
    entry.notes ? list(entry.notes) : "",
    "## Props",
    `| Prop | Type | Default | What it does |\n|---|---|---|---|\n${rows.join("\n")}`,
    element
      ? `Also takes every other \`<${element}>\` attribute${
          omitted.length > 0
            ? `, except ${omitted.map((key) => `\`${key}\``).join(", ")}`
            : ""
        }.`
      : "",
    "## Source",
    `\`\`\`tsx\n${source.trim()}\n\`\`\``,
  ];
  return `${sections.filter(Boolean).join("\n\n")}\n`;
}
