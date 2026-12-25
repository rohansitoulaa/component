import type { Metadata } from "next";
import {
  FontLink,
  Sample,
  SampleField,
  SampleText,
} from "@/gallery/font-sample";
import { fonts } from "@/registry/fonts";
import { groupByCategory, toSlug } from "@/registry/groups";

export const metadata: Metadata = {
  title: "Fonts",
  description:
    "Fonts for websites, from plain to handwritten, each in a real line. All free for client work.",
};

export default function FontsPage() {
  const [{ groups }] = groupByCategory(
    fonts.map((font) => ({
      ...font,
      category: "Fonts",
      subCategory: font.group,
    })),
  );

  return (
    <SampleText>
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Fonts</h1>
      {/* On a phone on its side it would take a third of the screen. */}
      <div className="top-16 z-5 -mx-4 mt-3 border-b border-border bg-background px-4 py-3 md:-mx-8 md:px-8 [@media(min-height:30rem)]:sticky">
        <SampleField />
      </div>
      <div className="mt-10 flex flex-col gap-16">
        {groups.map(({ name = "", items }, group) => (
          <section key={name} aria-labelledby={toSlug(name)}>
            <h2 id={toSlug(name)} className="text-2xl font-semibold">
              {name}
            </h2>
            <ul className="mt-2 flex flex-col divide-y divide-border">
              {items.map(({ name, title, headline, line }, index) => (
                <li key={name}>
                  <FontLink
                    name={name}
                    className="group flex scroll-mt-36 flex-col gap-3 rounded-lg py-7 md:py-9"
                  >
                    <Sample
                      font={name}
                      {...headline}
                      typed
                      onScreen={group === 0 && index < 2}
                      className="text-4xl leading-[1.15] text-balance md:text-6xl xl:text-7xl"
                    >
                      {line}
                    </Sample>
                    <span className="text-base text-muted-foreground transition-colors group-hover:text-foreground group-focus-visible:text-foreground">
                      {title}
                    </span>
                  </FontLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SampleText>
  );
}
