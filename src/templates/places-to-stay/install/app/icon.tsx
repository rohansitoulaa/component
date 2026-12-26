import { iconSize, makeIcon } from "@/templates/shared/lib/share-picture";
import { shareFont } from "../lib/fonts";
import { agency } from "../lib/agency";

export const size = iconSize;
export const contentType = "image/png";

export default function Icon() {
  return makeIcon(agency.shortName, { ...agency.look.share, font: shareFont });
}
