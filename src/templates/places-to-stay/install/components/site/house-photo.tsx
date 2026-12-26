import { SitePhoto } from "@/templates/shared/components/site/site-photo";
import type { Place } from "../../lib/places-type";

/** Whether there is anything to show in a frame. */
export const hasPicture = ({ photos, road }: Pick<Place, "photos" | "road">) =>
  photos.length > 0 || road !== undefined;

/** The house from outside. Without a photo its minutes stand there, and never
    another house. The frame is up to whoever shows it. */
export function HousePhoto({
  place: { photos, road },
  sizes,
  first,
}: {
  place: Place;
  sizes: string;
  /** It is on the first screen, so it doesn't wait. */
  first?: boolean;
}) {
  if (photos.length > 0)
    return <SitePhoto photo={photos[0]} sizes={sizes} first={first} />;
  return (
    <span className="absolute inset-0 grid place-content-center bg-muted text-2xl font-semibold text-muted-foreground tabular-nums">
      {road && `${road.minutesUp} min`}
    </span>
  );
}
