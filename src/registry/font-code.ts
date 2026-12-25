import { registryName, siteUrl } from "@/site";
import { fontGroups, licenceName } from "./define-font";
import sizes from "./font-sizes.json";
import type { FontEntry } from "./fonts";

const weightClasses: Record<number, string> = {
  400: "font-normal",
  500: "font-medium",
  600: "font-semibold",
  700: "font-bold",
  800: "font-extrabold",
};

const toImport = (title: string) => title.replaceAll(" ", "_");

function toVariable(name: string) {
  return name.replaceAll(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
}

/** One file holds every weight, or each weight is a file. */
export function getSize({ name, separateFiles }: FontEntry) {
  const size = (sizes as Record<string, number>)[name];
  if (!size) throw new Error(`${name}: run npm run fonts first`);
  return separateFiles ? `${size} KB per weight` : `${size} KB, every weight`;
}

/** Text, headlines and bold. Each of them is a download. */
function getUsedWeights({ weights, headline }: FontEntry) {
  return weights.filter((weight) =>
    [400, headline.weight, 700].includes(weight),
  );
}

/** What to paste into a Next.js project with Tailwind 4. */
export function getFontCode(font: FontEntry) {
  const { name, title, separateFiles, opticalSize, headline } = font;
  const variable = toVariable(name);
  const family = fontGroups[font.group];
  const settings = [
    'subsets: ["latin"]',
    separateFiles &&
      `weight: [${getUsedWeights(font)
        .map((weight) => `"${weight}"`)
        .join(", ")}]`,
    opticalSize && 'axes: ["opsz"]',
    `variable: "--font-${name}"`,
  ].filter(Boolean);

  const layout = `import { ${toImport(title)} } from "next/font/google";
import "./globals.css";

const ${variable} = ${toImport(title)}({
  ${settings.join(",\n  ")},
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={${variable}.variable}>
      <body>{children}</body>
    </html>
  );
}
`;
  const css = `@import "tailwindcss";

@theme inline {
  --font-${family}: var(--font-${name});
}
`;
  const classes = [
    `font-${family}`,
    "text-5xl",
    weightClasses[headline.weight],
    headline.tracking && `tracking-[${headline.tracking}]`,
  ].filter(Boolean);
  const page = `export default function Page() {
  return (
    <h1 className="${classes.join(" ")}">
      ${font.sample.headline}
    </h1>
  );
}
`;
  return { layout, css, page };
}

/** What an installed font is used for at once. Without this it would be the font
    of the whole page, code fonts included. */
function getSelector({ group, tags }: FontEntry) {
  if (group === "Handwritten") return ".font-hand";
  if (tags.includes("mono")) return "code, kbd, samp, pre";
  const isForHeadlines = group === "Headlines" || tags.includes("headlines");
  return isForHeadlines ? "h1, h2, h3, h4, h5, h6" : "html";
}

/** What `shadcn add` downloads. Next.js projects get next/font, others the
    npm package. */
export function getFontItem(font: FontEntry) {
  const { name, title, separateFiles } = font;
  const generic = font.tags.includes("serif")
    ? "serif"
    : font.tags.includes("mono")
      ? "monospace"
      : "sans-serif";
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...getFontSummary(font),
    font: {
      family: `'${title}${separateFiles ? "" : " Variable"}', ${generic}`,
      provider: "google",
      import: toImport(title),
      variable: `--font-${fontGroups[font.group]}`,
      ...(separateFiles && { weight: getUsedWeights(font).map(String) }),
      subsets: ["latin"],
      selector: getSelector(font),
      dependency: `@fontsource${separateFiles ? "" : "-variable"}/${name}`,
    },
  };
}

/** Its entry in the list of everything there is to install. */
export function getFontSummary(font: FontEntry) {
  return {
    name: `font-${font.name}`,
    type: "registry:font",
    title: font.title,
    description: font.description,
    categories: ["Fonts", font.group],
    meta: {
      updated: font.added,
      tags: font.tags,
      licence: licenceName,
      page: `${siteUrl}/r/font-${font.name}.md`,
    },
  };
}

const list = (items: readonly string[]) =>
  items.map((item) => `- ${item}`).join("\n");

const roles = {
  headline: "for the headline",
  text: "for the text",
  both: "for headline and text, with this font for a line beside them",
};

/** The page an agent reads before choosing a font. */
export function getFontMarkdown(
  font: FontEntry,
  findFont: (name: string) => FontEntry | undefined,
) {
  const { layout, css, page } = getFontCode(font);
  const { weight, tracking } = font.headline;
  const sections = [
    `# ${font.title}`,
    font.description,
    `Category: Fonts > ${font.group}. Tags: ${font.tags.join(", ")}.`,
    `Weights: ${font.weights.join(", ")}. File: ${getSize(font)}. Headlines: weight ${weight}${tracking ? `, letter-spacing ${tracking}` : ""}.`,
    `Licence: [${licenceName}](${font.licence}). Free for client work.`,
    "## When to use",
    list(font.whenToUse),
    "## When not to use",
    list(font.whenNotToUse),
    "## Pairs well with",
    list(
      font.pairs.map(
        ({ font: name, as }) =>
          `[${findFont(name)?.title}](${siteUrl}/r/font-${name}.md) ${roles[as]}`,
      ),
    ),
    "## Next.js with Tailwind CSS 4",
    `\`app/layout.tsx\`\n\n\`\`\`tsx\n${layout}\`\`\``,
    `\`app/globals.css\`\n\n\`\`\`css\n${css}\`\`\``,
    `\`app/page.tsx\`\n\n\`\`\`tsx\n${page}\`\`\``,
    "## Install",
    `\`\`\`bash\nnpx shadcn@latest add ${siteUrl}/r/font-${font.name}.json\n\`\`\``,
    `Sets \`--font-${fontGroups[font.group]}\` and uses it for \`${getSelector(font)}\`. With the \`@${registryName}\` registry in \`components.json\` (see ${siteUrl}/llms.txt), \`npx shadcn@latest add @${registryName}/font-${font.name}\` does the same.`,
  ];
  return `${sections.join("\n\n")}\n`;
}
