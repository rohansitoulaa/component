import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePreview } from "@/gallery/template-preview";
import { findTemplate } from "@/registry/templates";

type Props = PageProps<"/site/[template]/[[...path]]">;

async function findPage(params: Props["params"]) {
  const { template: name, path = [] } = await params;
  const template = findTemplate(name);
  const page = template?.pages.find(
    (page) => page.path === `/${path.join("/")}`,
  );
  return template && page && { template, page };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findPage(params);
  return {
    title: found && `${found.template.title}: ${found.page.title}`,
    robots: { index: false },
  };
}

/** A template as a site to click through, at the paths it has once installed. */
export default async function TemplatePage({ params, searchParams }: Props) {
  const found = await findPage(params);
  if (!found) notFound();

  const { mode: asked } = await searchParams;
  const mode = asked === "light" || asked === "dark" ? asked : undefined;

  return (
    <>
      {mode && (
        // Before the first paint, like the saved mode in the root layout.
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.dataset.mode="${mode}"`,
          }}
        />
      )}
      <TemplatePreview
        name={found.template.name}
        path={found.page.path}
        mode={mode}
      />
    </>
  );
}
