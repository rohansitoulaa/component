import { getReport } from "@/templates/shared/lib/find-leftovers";
import { getRobots } from "@/templates/shared/lib/launch";
import { hotel } from "../lib/hotel";
import { isReady, leftovers } from "../lib/leftovers";

export default function robots() {
  // A build makes this file once, and a layout many times over.
  console.info(`\n${getReport(leftovers)}\n`);
  if (!isReady) {
    console.info(
      "Read the answers about cancelling, dogs and stairs aloud to the owner.\n",
    );
  }
  return getRobots(hotel);
}
