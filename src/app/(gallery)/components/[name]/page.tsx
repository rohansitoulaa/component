import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { focusRing } from "@/gallery/styles";
import { CodeBlock, Workbench, type CodeFile } from "@/gallery/workbench";
import { catalog, findEntry } from "@/registry/catalog";
import { cn } from "@/lib/utils";
import { highlight } from "@/registry/highlight";
import { getFolder, getUsedComponents } from "@/registry/item";
import { pictures } from "@/registry/pictures";
import {
  getPackages,
  getProps,
  getThemeUse,
  readDemo,
  readSource,
  readUsage,
  readUtils,
  toJavaScript,
} from "@/registry/source";

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.map(({ name }) => ({ name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/components/[name]">): Promise<Metadata> {
  const entry = findEntry((await params).name);
  return { title: entry?.title, description: entry?.description };
}

async function toFile(
  name: string,
  code: string,
  lang: "tsx" | "jsx" | "ts" | "js",
): Promise<CodeFile> {
  return { name: `${name}.${lang}`, code, html: await highlight(code, lang) };
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <h2 id={id} className="text-2xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-pretty text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function ComponentPage({
  params,
}: PageProps<"/components/[name]">) {
  const entry = findEntry((await params).name);
  if (!entry) notFound();

  const { name } = entry;
  const folder = getFolder(entry);
  const [source, demo, usage, utils] = await Promise.all([
    readSource(name),
    readDemo(name),
    readUsage(name, folder),
    readUtils(),
  ]);
  const { props, element, omitted } = getProps(name, source);
  const packages = getPackages(source);
  const used = getUsedComponents(entry, source);
  const usedSources = await Promise.all(used.map(readSource));
  const usesUtils = source.includes('"@/lib/utils"');

  const component = `components/${folder}/${name}`;
  const [ts, js, utilsTs, utilsJs, usageTs, usageJs] = await Promise.all([
    toFile(component, source, "tsx"),
    toJavaScript(source).then((code) => toFile(component, code, "jsx")),
    toFile("lib/utils", utils, "ts"),
    toJavaScript(utils).then((code) => toFile("lib/utils", code, "js")),
    toFile("example", usage, "tsx"),
    toJavaScript(usage).then((code) => toFile("example", code, "jsx")),
  ]);

  const showUsage = (file: CodeFile) => (
    <Section id={file.name.replace(".", "-")} title="Usage">
      <CodeBlock file={file} />
      {used.length > 0 && (
        <p className="text-muted-foreground">
          Also installs{" "}
          {used.map((other, index) => (
            <Fragment key={other}>
              {index > 0 && ", "}
              <Link
                href={`/components/${other}`}
                className={cn(
                  "rounded-sm font-medium text-foreground underline underline-offset-4",
                  focusRing,
                )}
              >
                {findEntry(other)?.title ?? other}
              </Link>
            </Fragment>
          ))}
        </p>
      )}
      {packages.length > 0 && (
        <p className="text-muted-foreground">
          Needs{" "}
          <code className="font-mono text-sm text-foreground">
            {packages.join(", ")}
          </code>
        </p>
      )}
      {entry.notes && <List items={entry.notes} />}
    </Section>
  );

  return (
    <article
      className={cn(
        "mx-auto flex flex-col gap-10",
        // A section is shown as wide as the page allows.
        !entry.preview && "max-w-5xl",
      )}
    >
      <header className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {entry.title}
        </h1>
        <p className="max-w-2xl text-base text-pretty text-muted-foreground">
          {entry.description}
        </p>
      </header>

      <Workbench
        name={name}
        section={
          entry.preview && {
            title: entry.title,
            fillsScreen: entry.height === "screen",
            heights: pictures[name]?.heights,
          }
        }
        options={entry.options}
        theme={getThemeUse([source, ...usedSources].join("\n"), demo)}
        code={{
          ts: usesUtils ? [ts, utilsTs] : [ts],
          js: usesUtils ? [js, utilsJs] : [js],
        }}
        usage={{ ts: showUsage(usageTs), js: showUsage(usageJs) }}
      />

      <div className="grid gap-10 md:grid-cols-2">
        <Section id="when-to-use" title="When to use">
          <List items={entry.whenToUse} />
        </Section>
        <Section id="when-not-to-use" title="When not to use">
          <List items={entry.whenNotToUse} />
        </Section>
      </div>

      <Section id="props" title="Props">
        <dl className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card text-card-foreground">
          {props.map((prop) => (
            <div key={prop.name} className="flex flex-col gap-2 p-4">
              <dt className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-sm wrap-anywhere">
                <span className="font-semibold">{prop.name}</span>
                <span className="text-muted-foreground">{prop.type}</span>
              </dt>
              <dd className="flex flex-col gap-1 text-sm">
                {prop.description}
                {(prop.required || prop.default) && (
                  <span className="text-muted-foreground">
                    {prop.required ? (
                      "Required"
                    ) : (
                      <>
                        Default{" "}
                        <code className="font-mono wrap-anywhere">
                          {prop.default}
                        </code>
                      </>
                    )}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {element && (
          <p className="text-muted-foreground">
            Also takes every other{" "}
            <code className="font-mono text-sm">{`<${element}>`}</code>{" "}
            attribute
            {omitted.length > 0 && (
              <>
                , except{" "}
                <code className="font-mono text-sm">{omitted.join(", ")}</code>
              </>
            )}
            .
          </p>
        )}
      </Section>
    </article>
  );
}
