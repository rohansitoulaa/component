import { iconSize, makeIcon } from "@/templates/shared/lib/share-picture";
import { app } from "../lib/app";
import { iconFont } from "../lib/fonts";

export const size = iconSize;
export const contentType = "image/png";

export default function Icon() {
  return makeIcon(app.name, { ...app.icon, font: iconFont });
}
