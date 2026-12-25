import { business } from "../lib/business";
import { getReport, getRobots } from "@/templates/shared/lib/launch";
import { leftovers } from "../lib/leftovers";

export default function robots() {
  // A build makes this file once, and a layout many times over.
  console.info(`\n${getReport(leftovers)}\n`);
  return getRobots(business);
}
