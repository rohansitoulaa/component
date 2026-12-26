import type { Metadata } from "next";
import { NothingHere } from "../components/app/page-problem";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return <NothingHere />;
}
