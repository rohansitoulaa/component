import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { CodeBlock, Workbench, type CodeFile } from "@/gallery/workbench";
import { CopyButton } from "@/library/copy-button/copy-button";
import { catalog, findEntry } from "@/registry/catalog";
import { highlight } from "@/registry/highlight";
import { getInstallCommand } from "@/registry/item";
import {
  getPackages,
  getProps,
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
  const [source, usage, utils] = await Promise.all([
    readSource(name),
    readUsage(name),
    readUtils(),
  ]);
  const { props, element, omitted } = getProps(name, source);
  const packages = getPackages(source);
  const install = getInstallCommand(name);
  const usesUtils = source.includes('"@/lib/utils"');

  const component = `components/ui/${name}`;
  const [ts, js, utilsTs, utilsJs, usageFile] = await Promise.all([
    toFile(component, source, "tsx"),
    toJavaScript(source).then((code) => toFile(component, code, "jsx")),
    toFile("lib/utils", utils, "ts"),
    toJavaScript(utils).then((code) => toFile("lib/utils", code, "js")),
    toFile("example", usage, "tsx"),
  ]);

  return (
    <article className="mx-auto flex max-w-5xl flex-col gap-10">
      <header className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {entry.title}
        </h1>
        <p className="max-w-2xl text-base text-pretty text-muted-foreground">
          {entry.description}
        </p>
        <div className="flex max-w-2xl items-center gap-2 rounded-lg border border-border bg-card py-1 pr-1 pl-4">
          <code className="min-w-0 grow py-2 font-mono text-sm wrap-break-word">
            {install.split(/(?<=[^/]\/)(?!\/)/).map((part, index) => (
              <Fragment key={index}>
                {part}
                <wbr />
              </Fragment>
            ))}
          </code>
          <CopyButton value={install} size="sm" variant="ghost" />
        </div>
      </header>

      <Workbench
        name={name}
        options={entry.options}
        code={{
          ts: usesUtils ? [ts, utilsTs] : [ts],
          js: usesUtils ? [js, utilsJs] : [js],
        }}
      />

      <div className="grid gap-10 md:grid-cols-2">
        <Section id="when-to-use" title="When to use">
          <List items={entry.whenToUse} />
        </Section>
        <Section id="when-not-to-use" title="When not to use">
          <List items={entry.whenNotToUse} />
        </Section>
      </div>

      <Section id="usage" title="Usage">
        <CodeBlock file={usageFile} />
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
