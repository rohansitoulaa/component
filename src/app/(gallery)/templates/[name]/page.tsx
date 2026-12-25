import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/gallery/code-block";
import { List, Section } from "@/gallery/section";
import { focusRing } from "@/gallery/styles";
import { TemplateViewer } from "@/gallery/template-viewer";
import { cn } from "@/lib/utils";
import { findEntry } from "@/registry/catalog";
import { templateKinds } from "@/registry/define-template";
import { highlight } from "@/registry/highlight";
import { getSiteHref } from "@/registry/preview";
import {
  getInitCommand,
  getTemplateSections,
  readTypeFiles,
} from "@/registry/template-item";
import { findTemplate, templates } from "@/registry/templates";

export const dynamicParams = false;

export function generateStaticParams() {
  return templates.map(({ name }) => ({ name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/templates/[name]">): Promise<Metadata> {
  const template = findTemplate((await params).name);
  return { title: template?.title, description: template?.description };
}

const linkClass = cn(
  "inline-flex min-h-9 items-center rounded-sm font-medium underline decoration-border underline-offset-4 transition-colors hover:decoration-current pointer-coarse:min-h-11",
  focusRing,
);

export default async function TemplatePage({
  params,
}: PageProps<"/templates/[name]">) {
  const template = findTemplate((await params).name);
  if (!template) notFound();

  const { name, title, description, demos, mainFile, notes, states } = template;
  const { parts } = templateKinds[template.kind ?? "website"];
  const { pages } = demos[0];
  const command = getInitCommand(template);
  const [sections, types, commandHtml] = await Promise.all([
    getTemplateSections(template),
    readTypeFiles(template).then((files) =>
      Promise.all(
        files.map(async ({ file, code }) => ({
          name: file,
          code,
          html: await highlight(code, "ts"),
        })),
      ),
    ),
    highlight(command, "bash"),
  ]);

  return (
    <article className="mx-auto flex w-full flex-col gap-10">
      <header className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {title}
        </h1>
        <p className="max-w-2xl text-base text-pretty text-muted-foreground">
          {description}
        </p>
      </header>

      <TemplateViewer
        name={name}
        title={title}
        demos={demos.map(({ name, title, pages }) => ({ name, title, pages }))}
        states={states}
      />

      <Section id="install" title="Install">
        <CodeBlock
          file={{
            name: "In an empty folder",
            code: command,
            html: commandHtml,
          }}
        />
        <List items={notes} />
      </Section>

      <Section id="whats-in-it" title="What’s in it">
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          <div>
            <h3 className="text-base font-semibold">Pages</h3>
            <ul className="mt-2 flex flex-col">
              {pages.map(({ path, title }) => (
                <li key={path}>
                  <a
                    href={getSiteHref(name, path)}
                    target="_blank"
                    className={linkClass}
                  >
                    {title}
                    <span className="sr-only"> in a new tab</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-base font-semibold">{parts}</h3>
            <ul className="mt-2 flex flex-col sm:block sm:columns-2">
              {sections.map((section) => (
                <li key={section}>
                  <Link href={`/components/${section}`} className={linkClass}>
                    {findEntry(section)?.title ?? section}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="main-file" title={`What goes in ${mainFile}`}>
        {types.map((file) => (
          <CodeBlock key={file.name} file={file} />
        ))}
      </Section>

      <div className="grid gap-10 md:grid-cols-2">
        <Section id="when-to-use" title="When to use">
          <List items={template.whenToUse} />
        </Section>
        <Section id="when-not-to-use" title="When not to use">
          <List items={template.whenNotToUse} />
        </Section>
      </div>
    </article>
  );
}
