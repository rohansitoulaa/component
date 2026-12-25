import Link from "next/link";
import type { TemplateEntry } from "@/registry/templates";
import { cn } from "@/lib/utils";
import { SectionPicture } from "./section-picture";
import { focusRing } from "./styles";

export type TemplateTile = Pick<
  TemplateEntry,
  "name" | "title" | "description" | "tags"
> & {
  /** The names of its pictures, one for each business it is shown with. */
  pictures: string[];
};

/** Whole sites, twice as wide as a component. */
export function TemplateTiles({ templates }: { templates: TemplateTile[] }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {templates.map(({ name, title, description, pictures }) => (
        <li
          key={name}
          className={cn(
            "sheen-border flex min-w-0 flex-col rounded-xl border border-border bg-card text-card-foreground",
            pictures.length > 1 && "lg:col-span-2",
          )}
        >
          <div
            className={cn(
              "grid gap-px overflow-hidden rounded-t-xl bg-border",
              pictures.length > 1 && "sm:grid-cols-2",
            )}
          >
            {pictures.map((picture) => (
              <SectionPicture
                key={picture}
                name={picture}
                title={title}
                className="rounded-none"
                sizes="(width < 40rem) 100vw, 40rem"
              />
            ))}
          </div>
          <Link
            href={`/templates/${name}`}
            className={cn(
              "flex min-w-0 grow flex-col gap-1 rounded-b-xl border-t border-border px-4 py-3 transition-colors hover:bg-muted",
              focusRing,
              "focus-visible:-outline-offset-2",
            )}
          >
            <span className="text-base font-semibold">{title}</span>
            <span className="text-sm leading-snug text-pretty text-muted-foreground">
              {description}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
