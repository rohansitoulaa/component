import { getIcons } from "@/icons/data";
import { catalog } from "@/registry/catalog";
import { fonts } from "@/registry/fonts";
import { groupByCategory } from "@/registry/groups";
import { registryName, siteName, siteUrl } from "@/site";

export const dynamic = "force-static";

export function GET() {
  const everything = [
    ...catalog.map(({ name, title, description, category, subCategory }) => ({
      name,
      title,
      description,
      category,
      subCategory,
    })),
    ...fonts.map(({ name, title, description, group }) => ({
      name: `font-${name}`,
      title,
      description,
      category: "Fonts",
      subCategory: group,
    })),
  ];
  const sections = groupByCategory(everything).flatMap((category) =>
    category.groups.map(({ name, items }) => {
      const links = items.map(
        (entry) =>
          `- [${entry.title}](${siteUrl}/r/${entry.name}.md): ${entry.description}`,
      );
      const title = name ? `${category.name}: ${name}` : category.name;
      return `## ${title}\n\n${links.join("\n")}`;
    }),
  );
  const intro = `# ${siteName}

React 19.2, TypeScript and Tailwind CSS 4 components, and fonts, installed with shadcn.

- Search: ${siteUrl}/r/registry.json?q=hold+to+delete&limit=10
- Read one: ${siteUrl}/r/<name>.md
- Install one: npx shadcn@latest add ${siteUrl}/r/<name>.json
- As a namespace: add "@${registryName}": "${siteUrl}/r/{name}.json" to "registries" in components.json, then npx shadcn@latest search @${registryName} --query "hold to delete"`;

  const icons = `## Animated icons

${getIcons().length} icons that play once on hover, focus or tap, each in one file. They are not in the component search.

- Search: ${siteUrl}/r/icons.json?q=delete&limit=10 (also category, library, style and offset)
- Read one: ${siteUrl}/r/icons/<id>.md
- Install one: npx shadcn@latest add ${siteUrl}/r/icons/<id>.json, or @${registryName}/icons/<id> with the namespace`;

  return new Response(`${[intro, icons, ...sections].join("\n\n")}\n`);
}
