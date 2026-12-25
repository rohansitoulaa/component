import { makePicture, pictureSize } from "@/templates/shared/lib/share-picture";
import { shareFont } from "../lib/fonts";
import { hotel } from "../lib/hotel";

export const alt = `${hotel.name}: ${hotel.what}`;
export const size = pictureSize;
export const contentType = "image/png";

export default function Image() {
  return makePicture(
    { title: hotel.copy.home.title, name: hotel.name },
    { ...hotel.look.share, font: shareFont },
  );
}
