import { Suspense, type ReactNode } from "react";
import { Loader } from "./loader";

/** The words stay away for a third of a second, so a quick answer never flashes. */
export function Invoices({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Loader
          showLabel
          label="Getting this month's invoices"
          className="min-h-40 justify-center"
        />
      }
    >
      {children}
    </Suspense>
  );
}
