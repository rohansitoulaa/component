import { getReport } from "@/templates/shared/lib/find-leftovers";
import { getRobots } from "@/templates/shared/lib/launch";
import { agency } from "../lib/agency";
import { isReady, leftovers } from "../lib/leftovers";
import { findPhotoPositions } from "../lib/photo-positions";

export default function robots() {
  // A build makes this file once, and a layout many times over.
  const positions = findPhotoPositions().map((photo) => ({
    text: `It says where the house stands, inside the file. Save it again without its data: ${photo}`,
    hides: false,
  }));
  console.info(`\n${getReport([...leftovers, ...positions])}\n`);
  if (!isReady) {
    console.info(
      "Read the facts and the rules of each house aloud to its owner.\n",
    );
  }
  return getRobots(agency);
}
