import type { MetadataRoute } from "next";
import { getReport } from "@/templates/shared/lib/find-leftovers";
import { getLeftovers } from "../lib/leftovers";
import { setup } from "../lib/setup";

export default function robots(): MetadataRoute.Robots {
  // A build makes this file once, and a layout many times over.
  const report = getReport(getLeftovers(setup), {
    headline: "Don't put real people into this until all of it is gone:",
    nothingLeft: "Nothing made up is left in this app.",
  });
  console.info(`\n${report}\n`);
  // Every page says "noindex", and only who may read it can see that.
  return { rules: { userAgent: "*", allow: "/" } };
}
