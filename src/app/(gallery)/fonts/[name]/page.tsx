import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CodeFile } from "@/gallery/code-block";
import { FontCode } from "@/gallery/font-code";
import {
  FontLink,
  Sample,
  SampleField,
  SampleText,
} from "@/gallery/font-sample";
import { List, Section } from "@/gallery/section";
import { focusRing } from "@/gallery/styles";
import { cn } from "@/lib/utils";
import { licenceName, type PairRole } from "@/registry/define-font";
import { getFontCode, getSize } from "@/registry/font-code";
import { findFont, fonts, type FontEntry } from "@/registry/fonts";
import { highlight } from "@/registry/highlight";
import { toJavaScript } from "@/registry/source";

export const dynamicParams = false;

export function generateStaticParams() {
  return fonts.map(({ name }) => ({ name }));
}

export async function generateMetadata({
  params,
}: PageProps<"/fonts/[name]">): Promise<Metadata> {
  const font = findFont((await params).name);
  return { title: font?.title, description: font?.description };
}

async function toFile(
  name: string,
  code: string,
  lang: "tsx" | "jsx" | "css",
): Promise<CodeFile> {
  return { name: `${name}.${lang}`, code, html: await highlight(code, lang) };
}

/** Two fonts at work together, each in its own part. */
function Pairing({
  font,
  partner,
  as,
}: {
  font: FontEntry;
  partner: FontEntry;
  as: PairRole;
}) {
  const top = as === "text" ? font : partner;
  const bottom = as === "headline" ? font : partner;
  const { sample } = as === "both" ? partner : font;

  return (
    <li className="sheen-border flex min-w-0 flex-col rounded-xl border border-border bg-card text-card-foreground">
      <div className="flex grow flex-col gap-4 p-6">
        <Sample
          font={top.name}
          {...top.headline}
          className="text-3xl leading-[1.15] text-balance"
        >
          {sample.headline}
        </Sample>
        <Sample font={bottom.name} className="leading-relaxed text-pretty">
          {sample.text}
        </Sample>
        {as === "both" && (
          <Sample
            font={font.name}
            className={cn(
              "mt-auto border-t border-border pt-4",
              font.group === "Handwritten" ? "text-2xl" : "text-sm",
            )}
          >
            {font.line}
          </Sample>
        )}
      </div>
      <FontLink
        name={partner.name}
        className="flex min-h-11 items-center rounded-b-xl border-t border-border px-6 py-2 text-sm font-semibold transition-colors hover:bg-muted focus-visible:-outline-offset-2"
      >
        {partner.title}
      </FontLink>
    </li>
  );
}

export default async function FontPage({ params }: PageProps<"/fonts/[name]">) {
  const font = findFont((await params).name);
  if (!font) notFound();

  const { name, title, headline, sample } = font;
  const { layout, css, page } = getFontCode(font);
  const [layoutTs, layoutJs, styles, pageTs, pageJs] = await Promise.all([
    toFile("app/layout", layout, "tsx"),
    toJavaScript(layout).then((code) => toFile("app/layout", code, "jsx")),
    toFile("app/globals", css, "css"),
    toFile("app/page", page, "tsx"),
    toFile("app/page", page, "jsx"),
  ]);

  return (
    <SampleText>
      <article className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="flex flex-col gap-4">
          <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
            {title}
          </h1>
          <p className="max-w-2xl text-base text-pretty text-muted-foreground">
            {font.description}
          </p>
          <SampleField className="mt-2" />
        </header>

        <div className="flex flex-col gap-6">
          <Sample
            font={name}
            {...headline}
            typed
            onScreen
            className="text-5xl leading-[1.1] text-balance md:text-7xl xl:text-8xl"
          >
            {sample.headline}
          </Sample>
          <Sample
            font={name}
            weight={400}
            onScreen
            className={cn(
              "max-w-2xl leading-relaxed text-pretty",
              font.group === "Handwritten"
                ? "text-2xl"
                : "text-lg md:text-xl md:leading-relaxed",
            )}
          >
            {sample.text}
          </Sample>
        </div>

        <Section id="weights" title="Weights">
          <dl className="flex flex-col divide-y divide-border">
            {font.weights.map((weight) => (
              <div key={weight} className="flex items-baseline gap-6 py-3">
                <dt className="w-8 shrink-0 text-sm text-muted-foreground tabular-nums">
                  {weight}
                </dt>
                <dd className="min-w-0">
                  <Sample
                    font={name}
                    weight={weight}
                    typed
                    className="text-2xl leading-tight md:text-3xl"
                  >
                    {font.line}
                  </Sample>
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-muted-foreground">{getSize(font)}</p>
        </Section>

        <Section id="pairings" title="Pairs well with">
          <ul className="grid gap-4 md:grid-cols-2">
            {font.pairs.map(({ font: other, as }) => {
              const partner = findFont(other);
              if (!partner) throw new Error(`${name}: no font named ${other}`);
              return (
                <Pairing key={other} font={font} partner={partner} as={as} />
              );
            })}
          </ul>
        </Section>

        <div className="grid gap-10 md:grid-cols-2">
          <Section id="when-to-use" title="When to use">
            <List items={font.whenToUse} />
          </Section>
          <Section id="when-not-to-use" title="When not to use">
            <List items={font.whenNotToUse} />
          </Section>
        </div>

        <Section id="licence" title="Licence">
          <p className="text-muted-foreground">
            <a
              href={font.licence}
              className={cn(
                "rounded-sm font-medium text-foreground underline underline-offset-4",
                focusRing,
              )}
            >
              {licenceName}
            </a>
            , free for client work.
          </p>
        </Section>

        <Section id="code" title="Next.js with Tailwind CSS 4">
          <FontCode
            code={{
              ts: [layoutTs, styles, pageTs],
              js: [layoutJs, styles, pageJs],
            }}
          />
        </Section>
      </article>
    </SampleText>
  );
}
