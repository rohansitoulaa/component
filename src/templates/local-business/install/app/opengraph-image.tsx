import { business } from "../lib/business";
import { shareFont } from "../lib/fonts";
import { makePicture, pictureSize } from "@/templates/shared/lib/share-picture";

export const alt = `${business.name}: ${business.what}`;
export const size = pictureSize;
export const contentType = "image/png";

export default function Image() {
  return makePicture(
    { title: business.copy.home.title, name: business.name },
    { ...business.look.share, font: shareFont },
  );
}
