import { iconSize, makeIcon } from "@/templates/shared/lib/share-picture";
import { shareFont } from "../lib/fonts";
import { hotel } from "../lib/hotel";

export const size = iconSize;
export const contentType = "image/png";

export default function Icon() {
  return makeIcon(hotel.shortName, { ...hotel.look.share, font: shareFont });
}
