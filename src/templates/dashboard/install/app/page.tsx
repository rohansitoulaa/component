import { redirect } from "next/navigation";
import { app } from "../lib/app";

/** The first page of the menu is where everybody starts. */
export default function Page() {
  redirect(app.menu.items[0].href);
}
