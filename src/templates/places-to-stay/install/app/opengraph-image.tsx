import { makePicture, pictureSize } from "@/templates/shared/lib/share-picture";
import { agency } from "../lib/agency";
import { shareFont } from "../lib/fonts";

export const alt = `${agency.name}: ${agency.what}`;
export const size = pictureSize;
export const contentType = "image/png";

export default function Image() {
  return makePicture(
    { title: agency.what, name: agency.name },
    { ...agency.look.share, font: shareFont },
  );
}
