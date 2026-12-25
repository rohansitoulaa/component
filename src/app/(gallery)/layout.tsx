import { Suspense } from "react";
import { Logo } from "@/gallery/logo";
import { MobileNav } from "@/gallery/mobile-nav";
import { ModeToggle } from "@/gallery/mode-toggle";
import { SearchField } from "@/gallery/search-field";
import { Sidebar, type NavProps } from "@/gallery/sidebar";
import { focusRing } from "@/gallery/styles";
import { cn } from "@/lib/utils";
import { toDay } from "@/registry/badge";
import { catalog } from "@/registry/catalog";
import { groupByCategory } from "@/registry/groups";

export default function GalleryLayout({ children }: LayoutProps<"/">) {
  const nav: NavProps = {
    builtOn: toDay(new Date()),
    categories: groupByCategory(
      catalog.map(
        ({ name, title, category, subCategory, version, added, updated }) => ({
          name,
          title,
          category,
          subCategory,
          version,
          added,
          updated,
        }),
      ),
    ),
  };

  return (
    <div className="mx-auto grid max-w-384 md:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#content"
        className={cn(
          "fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus:translate-y-0",
          focusRing,
        )}
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh scroll-py-20 flex-col gap-4 overflow-y-auto border-r border-border bg-sidebar p-4 [scrollbar-width:thin] md:flex">
        <Logo className="mt-2" />
        <Sidebar {...nav} />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b border-border bg-background px-4 md:px-8">
          <MobileNav {...nav} />
          <Suspense fallback={<div className="grow" />}>
            <SearchField />
          </Suspense>
          <ModeToggle />
        </header>
        <main
          id="content"
          tabIndex={-1}
          className="px-4 py-8 outline-none md:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
