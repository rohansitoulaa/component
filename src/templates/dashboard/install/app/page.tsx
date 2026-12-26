import { redirect } from "next/navigation";
import { app } from "../lib/app";
import { has } from "../lib/data/index";
import { hasPage } from "../lib/data/has";

/** The first page of the menu that this app has is where everybody starts. */
export default function Page() {
  const first = app.menu.items.find(({ href }) => hasPage(has, href));
  redirect(first?.href ?? app.listPath);
}
