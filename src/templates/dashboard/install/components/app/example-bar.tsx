import { setup } from "../../lib/setup";
import { texts } from "../../lib/texts";

/** On every page as long as the data is made up. Only lib/setup.ts takes it
    away, together with the example itself. */
export function ExampleBar() {
  if (setup.data !== "example") return null;
  return (
    <aside
      aria-label={texts.frame.madeUpLabel}
      className="flex min-h-8 items-center bg-muted px-4 py-1 text-xs text-pretty sm:text-sm md:px-8"
    >
      {texts.frame.madeUp}
    </aside>
  );
}
