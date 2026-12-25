import "server-only";
import { toSlug } from "@/registry/groups";
import { registryName, siteUrl } from "@/site";
import { getIconCode } from "./code";
import { getIcons, type IconEntry } from "./data";
import { strokeRange } from "./drawing";
import { getLicenceNames, libraries } from "./licences";

const toUrl = (id: string, extension: string) =>
  `${siteUrl}/r/icons/${id}.${extension}`;

function describe({ name, library, motion }: IconEntry) {
  return `Animated ${name} icon from ${libraries[library].name}. ${motion}`;
}

/** What a search returns for each icon. */
export function getSummary(entry: IconEntry) {
  const { id, name, category, library, style, motion } = entry;
  return {
    id,
    name,
    category,
    library,
    style,
    motion,
    install: toUrl(id, "json"),
  };
}

/** What there is to choose from, with how many icons each has. */
export function getFacets() {
  const count = (getValue: (entry: IconEntry) => string) =>
    [...Map.groupBy(getIcons(), getValue)].map(
      ([value, entries]) => [value, entries.length] as const,
    );
  return {
    categories: count(({ category }) => category)
      .map(([name, total]) => ({ id: toSlug(name), name, count: total }))
      .sort((a, b) => (a.id < b.id ? -1 : 1)),
    libraries: count(({ library }) => library).map(([id, total]) => ({
      id,
      name: libraries[id].name,
      count: total,
    })),
    styles: count(({ style }) => style).map(([id, total]) => ({
      id,
      count: total,
    })),
  };
}

/** What `shadcn add` downloads. */
export async function getIconItem(id: string) {
  const made = await getIconCode(id);
  if (!made) return undefined;
  const { entry, code, packages } = made;
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: id,
    type: "registry:ui",
    title: `${entry.name} icon`,
    description: describe(entry),
    dependencies: packages,
    files: [
      {
        path: `icons/${id}.tsx`,
        type: "registry:ui",
        target: `@ui/${id}.tsx`,
        content: code,
      },
    ],
    categories: ["Icons", entry.category],
    meta: {
      library: entry.library,
      style: entry.style,
      licence: getLicenceNames(entry.library, entry.style),
      source: entry.source,
      page: toUrl(id, "md"),
    },
  };
}

/** The page an agent reads before installing an icon. */
export async function getIconMarkdown(id: string) {
  const made = await getIconCode(id);
  if (!made) return undefined;
  const { entry, code, component, packages, stroke } = made;
  const { min, max } = strokeRange;
  const sections = [
    `# ${entry.name} icon`,
    describe(entry),
    `Id: \`${id}\`. Category: ${entry.category}. Style: ${entry.style}. Licence: ${getLicenceNames(entry.library, entry.style)}, included in the file. Shown by the library at ${entry.source}.`,
    "## Install",
    `\`\`\`bash\nnpx shadcn@latest add ${toUrl(id, "json")}\n\`\`\``,
    `Adds \`components/ui/${id}.tsx\` and installs ${packages.join(", ")}. Needs React 19. With the \`@${registryName}\` registry in \`components.json\` (see ${siteUrl}/llms.txt), \`npx shadcn@latest add @${registryName}/icons/${id}\` does the same.`,
    "## Usage",
    `\`\`\`tsx\nimport { ${component} } from "@/components/ui/${id}";\n\n<button type="button">\n  <${component} size={20} /> ${entry.name}\n</button>;\n\`\`\``,
    [
      "- It plays once when the button or link around it is pointed at, reached with the keyboard or tapped. Alone, the icon itself is what counts.",
      "- It stays still when the system asks for reduced motion, and in a disabled button.",
      "- It takes its colour from the text around it.",
    ].join("\n"),
    "## Props",
    `| Prop | Type | Default | What it does |\n|---|---|---|---|\n| \`size\` | \`number \\| string\` | \`24\` | Width and height. Classes such as \`size-5\` win over it. |\n| \`label\` | \`string\` | | Says what the icon means. Without it, screen readers skip the icon. |`,
    `Also takes every other \`<svg>\` attribute${
      stroke === null
        ? ""
        : `, such as \`strokeWidth\` (${stroke} here, ${min} to ${max} looks right)`
    }.`,
    "## Source",
    `\`\`\`tsx\n${code.trim()}\n\`\`\``,
  ];
  return `${sections.join("\n\n")}\n`;
}
