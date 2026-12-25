import { Suspense, type ReactNode } from "react";
import { Logo } from "@/gallery/logo";
import { MobileNav } from "@/gallery/mobile-nav";
import { ModeToggle } from "@/gallery/mode-toggle";
import { SearchField } from "@/gallery/search-field";
import { Sidebar, type NavProps } from "@/gallery/sidebar";
import { focusRing } from "@/gallery/styles";
import { cn } from "@/lib/utils";
import { toDay } from "@/registry/badge";
import { catalog } from "@/registry/catalog";
import { getLiveNames } from "@/registry/define";
import { fonts } from "@/registry/fonts";
import { groupByCategory } from "@/registry/groups";
import { templates } from "@/registry/templates";

function SkipLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className={cn(
        "fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus:translate-y-0",
        focusRing,
      )}
    >
      {children}
    </a>
  );
}

export default function GalleryLayout({ children }: LayoutProps<"/">) {
  const components = catalog.map(
    ({ name, title, category, subCategory, version, added, updated }) => ({
      name,
      title,
      category,
      subCategory,
      version,
      added,
      updated,
      href: `/components/${name}`,
    }),
  );
  const nav: NavProps = {
    builtOn: toDay(new Date()),
    categories: groupByCategory([
      ...templates.map(({ name, title, version, added, updated }) => ({
        name,
        title,
        category: "Templates",
        version,
        added,
        updated,
        href: `/templates/${name}`,
      })),
      ...components,
      ...fonts.map(({ name, title, group, added }) => ({
        name,
        title,
        category: "Fonts",
        subCategory: group,
        version: "1.0.0",
        added,
        updated: added,
        href: `/fonts/${name}`,
      })),
    ]).map((category) =>
      category.name === "Fonts"
        ? { ...category, page: { href: "/fonts", label: "All fonts" } }
        : category,
    ),
  };

  return (
    <div className="mx-auto grid max-w-384 md:grid-cols-[16rem_minmax(0,1fr)]">
      <SkipLink href="#content">Skip to content</SkipLink>
      <SkipLink href="#search">Skip to search</SkipLink>
      <aside className="sticky top-0 hidden h-dvh scroll-py-20 flex-col gap-4 overflow-y-auto border-r border-border bg-sidebar p-4 [scrollbar-width:thin] md:flex">
        <Logo className="mt-2" />
        <Sidebar {...nav} />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b border-border bg-background px-4 md:px-8">
          <MobileNav {...nav} />
          <Suspense fallback={<div className="grow" />}>
            <SearchField demos={getLiveNames(catalog)} />
          </Suspense>
          <ModeToggle />
        </header>
        <main
          id="content"
          tabIndex={-1}
          className="px-4 py-8 outline-none md:px-8"
        >
          {/* The menu, search and theme button work before the demos have loaded. */}
          <Suspense>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
