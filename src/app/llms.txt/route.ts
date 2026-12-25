import { catalog } from "@/registry/catalog";
import { groupByCategory } from "@/registry/groups";
import { registryName, siteName, siteUrl } from "@/site";

export const dynamic = "force-static";

export function GET() {
  const sections = groupByCategory(catalog).flatMap((category) =>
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

React 19.2, TypeScript and Tailwind CSS 4 components, installed with shadcn.

- Search: ${siteUrl}/r/registry.json?q=hold+to+delete&limit=10
- Read one: ${siteUrl}/r/<name>.md
- Install one: npx shadcn@latest add ${siteUrl}/r/<name>.json
- As a namespace: add "@${registryName}": "${siteUrl}/r/{name}.json" to "registries" in components.json, then npx shadcn@latest search @${registryName} --query "hold to delete"`;

  return new Response(`${[intro, ...sections].join("\n\n")}\n`);
}
