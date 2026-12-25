"use client";

import type { ReactNode } from "react";
import { Tabs } from "./tabs";

type View = "orders" | "notes";

/** The page reads `?tab=` and passes it as `view`, so a link opens the right tab. */
export function CustomerTabs({
  view,
  orders,
  notes,
}: {
  view: View;
  orders: ReactNode;
  notes: ReactNode;
}) {
  return (
    <Tabs
      label="Customer"
      defaultValue={view}
      onValueChange={(next) => history.replaceState(null, "", `?tab=${next}`)}
      tabs={[
        {
          value: "orders",
          label: "Orders",
          href: "?tab=orders",
          content: orders,
        },
        { value: "notes", label: "Notes", href: "?tab=notes", content: notes },
      ]}
    />
  );
}
