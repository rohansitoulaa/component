import type { Metadata } from "next";
import { NothingHere } from "../components/app/page-problem";
import { texts } from "../lib/texts";

export const metadata: Metadata = { title: texts.pages.nothing };

export default function NotFound() {
  return <NothingHere />;
}
