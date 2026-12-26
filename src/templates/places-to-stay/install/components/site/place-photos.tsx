import { cn } from "@/lib/utils";
import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { Place } from "../../lib/places-type";
import { fill } from "../../lib/words";
import { ButtonLink } from "./button-link";
import { HousePhoto } from "./house-photo";

/** From this many on, all of them are at the end of the page too. */
export const manyPhotos = 4;

/** The house from outside, and up to two small ones beside it. */
export function PlacePhotos({ place, label }: { place: Place; label: string }) {
  const [first, ...rest] = place.photos;
  const small = rest.slice(0, 2);
  const frame =
    "relative overflow-hidden bg-muted max-md:aspect-4/3 md:rounded-xl [&_img]:object-cover";
  return (
    <div className="md:px-8 md:pt-4 xl:px-20">
      <div
        className={cn(
          "relative mx-auto grid max-w-7xl gap-1 md:h-[min(26.25rem,50svh)] md:gap-3",
          small.length > 0 && "grid-cols-2 md:grid-cols-[2fr_1fr]",
          small.length > 1 && "md:grid-rows-2",
        )}
      >
        <div
          className={cn(
            frame,
            small.length > 0 && "max-md:col-span-2",
            small.length > 1 && "md:row-span-2",
          )}
        >
          {first ? (
            <SitePhoto
              first
              photo={first}
              sizes="(min-width: 768px) 66vw, 100vw"
            />
          ) : (
            <HousePhoto place={place} sizes="100vw" />
          )}
        </div>
        {small.map((photo) => (
          <div
            key={photo.src}
            className={cn(
              frame,
              small.length === 1 && "max-md:col-span-2 max-md:aspect-2/1",
            )}
          >
            <SitePhoto photo={photo} sizes="(min-width: 768px) 33vw, 50vw" />
          </div>
        ))}
        {place.photos.length >= manyPhotos && (
          <ButtonLink
            href="#photos"
            variant="outline"
            className="absolute right-3 bottom-3 min-h-11"
          >
            {fill(label, { count: `${place.photos.length}` })}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
