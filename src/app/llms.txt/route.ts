import { catalog } from "@/registry/catalog";
import { fonts } from "@/registry/fonts";
import { groupByCategory } from "@/registry/groups";
import { templates } from "@/registry/templates";
import { getThemes } from "@/registry/tokens";
import { registryName, siteName, siteUrl } from "@/site";

export const dynamic = "force-static";

export async function GET() {
  const themes = await getThemes();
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
  const sites = templates.map(
    ({ name, title, description }) =>
      `- [${title}](${siteUrl}/r/${name}.md): ${description}`,
  );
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

React 19.2, TypeScript and Tailwind CSS 4 components, fonts and whole websites, installed with shadcn.

- Search: ${siteUrl}/r/registry.json?q=hold+to+delete&limit=10
- Read one: ${siteUrl}/r/<name>.md
- Install one: npx shadcn@latest add ${siteUrl}/r/<name>.json
- Other colours and corners for a whole project: npx shadcn@latest add ${siteUrl}/r/theme-<name>.json, with ${themes.join(", ")}
- As a namespace: add "@${registryName}": "${siteUrl}/r/{name}.json" to "registries" in components.json, then npx shadcn@latest search @${registryName} --query "hold to delete"`;

  return new Response(
    `${[intro, `## Templates\n\n${sites.join("\n")}`, ...sections].join("\n\n")}\n`,
  );
}
