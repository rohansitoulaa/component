import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePreview } from "@/gallery/template-preview";
import { findTemplate } from "@/registry/templates";
import { getPageTheme } from "@/registry/tokens";

type Props = PageProps<"/site/[template]/[[...path]]">;

async function findPage({ params, searchParams }: Props) {
  const { template: name, path: parts = [] } = await params;
  const asked = await searchParams;
  const template = findTemplate(name);
  if (!template) return undefined;
  const demo =
    template.demos.find(({ name }) => name === asked.demo) ?? template.demos[0];
  const path = `/${parts.join("/")}`;
  const page = demo.pages.find((page) => page.path === path);
  return { template, demo, path, title: page?.title ?? "Page not found" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await findPage(props);
  return {
    title: found && `${found.demo.title}: ${found.title}`,
    robots: { index: false },
  };
}

/** A date with its offset, so it is the same moment everywhere. */
const moment = /^\d{4}-\d\d-\d\dT\d\d:\d\d(Z|[+-]\d\d:\d\d)$/;

/**
 * A template as a site to click through, at the paths it has once installed.
 * Any other path shows the page that the site has for those.
 */
export default async function TemplatePage(props: Props) {
  const found = await findPage(props);
  if (!found) notFound();

  const asked = await props.searchParams;
  const mode =
    asked.mode === "light" || asked.mode === "dark" ? asked.mode : undefined;
  const now =
    typeof asked.now === "string" &&
    moment.test(asked.now) &&
    !Number.isNaN(Date.parse(asked.now))
      ? asked.now
      : undefined;
  const { states } = found.template;
  const state =
    states && (states.find(({ name }) => name === asked.state) ?? states[0]);
  const search = new URLSearchParams(
    Object.entries(asked).flatMap(([key, value = []]) =>
      [value].flat().map((one) => [key, one]),
    ),
  );

  const theme = await getPageTheme(found.demo.theme);

  return (
    <>
      <style>{theme}</style>
      <TemplatePreview
        name={found.template.name}
        demo={found.demo.name}
        path={found.path}
        search={search.toString()}
        state={state?.name}
        mode={mode}
        now={now}
      />
    </>
  );
}
