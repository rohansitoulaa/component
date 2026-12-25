import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFrameScript } from "@/gallery/frame-styles";
import { TemplatePreview } from "@/gallery/template-preview";
import { findTemplate } from "@/registry/templates";

type Props = PageProps<"/site/[template]/[[...path]]">;

async function findPage(params: Props["params"]) {
  const { template: name, path: parts = [] } = await params;
  const template = findTemplate(name);
  const path = `/${parts.join("/")}`;
  const page = template?.pages.find((page) => page.path === path);
  return template && { template, path, title: page?.title ?? "Page not found" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findPage(params);
  return {
    title: found && `${found.template.title}: ${found.title}`,
    robots: { index: false },
  };
}

/** A date with its offset, so it is the same moment everywhere. */
const moment = /^\d{4}-\d\d-\d\dT\d\d:\d\d(Z|[+-]\d\d:\d\d)$/;

/**
 * A template as a site to click through, at the paths it has once installed.
 * Any other path shows the page that the site has for those.
 */
export default async function TemplatePage({ params, searchParams }: Props) {
  const found = await findPage(params);
  if (!found) notFound();

  const asked = await searchParams;
  const mode =
    asked.mode === "light" || asked.mode === "dark" ? asked.mode : undefined;
  const now =
    typeof asked.now === "string" &&
    moment.test(asked.now) &&
    !Number.isNaN(Date.parse(asked.now))
      ? asked.now
      : undefined;
  const search = new URLSearchParams(
    Object.entries(asked).flatMap(([key, value = []]) =>
      [value].flat().map((one) => [key, one]),
    ),
  );

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: getFrameScript(mode) }} />
      <TemplatePreview
        name={found.template.name}
        path={found.path}
        search={search.toString()}
        mode={mode}
        now={now}
      />
    </>
  );
}
