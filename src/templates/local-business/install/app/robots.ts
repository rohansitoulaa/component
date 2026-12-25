import { business } from "../lib/business";
import { getReport } from "@/templates/shared/lib/find-leftovers";
import { getRobots } from "@/templates/shared/lib/launch";
import { getAllLeftovers } from "../lib/leftovers";

export default function robots() {
  // A build makes this file once, and a layout many times over.
  console.info(`\n${getReport(getAllLeftovers())}\n`);
  return getRobots(business);
}
