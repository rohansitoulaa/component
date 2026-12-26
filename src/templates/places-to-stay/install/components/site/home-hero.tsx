import { cn } from "@/lib/utils";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { Agency } from "../../lib/agency-type";
import { fill } from "../../lib/words";
import { PageTitle } from "./page-section";

/** What stands before the search, while nobody has asked for anything. */
export function HomeHero({
  agency: { copy, homePhoto },
  count,
}: {
  agency: Agency;
  count: number;
}) {
  return (
    <div className="px-4 pt-4 md:px-8 md:pt-4 xl:px-20">
      <div
        className={cn(
          "mx-auto grid max-w-7xl gap-6 md:gap-10",
          homePhoto ? "md:grid-cols-2" : "md:py-8",
        )}
      >
        <div className="flex flex-col justify-center">
          <PageTitle>{fill(copy.home.title, { count })}</PageTitle>
          <p className="mt-4 max-w-[46ch] text-lg text-pretty">
            {copy.home.text}
          </p>
        </div>
        {homePhoto && (
          <div className="relative overflow-hidden rounded-xl bg-muted max-md:hidden md:h-60 [&_img]:object-cover">
            <SitePhoto
              first
              photo={homePhoto}
              // A phone doesn't show it, so it gets the smallest one.
              sizes="(min-width: 768px) 50vw, 1px"
            />
          </div>
        )}
      </div>
    </div>
  );
}
