import { business } from "../lib/business";
import { shareFont } from "../lib/fonts";
import { iconSize, makeIcon } from "@/templates/shared/lib/share-picture";

export const size = iconSize;
export const contentType = "image/png";

export default function Icon() {
  return makeIcon(business.shortName, {
    ...business.look.share,
    font: shareFont,
  });
}
