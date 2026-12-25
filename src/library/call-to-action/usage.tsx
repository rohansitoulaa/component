import { CallToAction } from "./call-to-action";

export function LastWord() {
  return (
    <CallToAction
      title="It’s 23:40 and the freezer is humming again."
      description="Type it, lock up, go home. Marcus reads it at 05:55."
      action={{ label: "Write tonight’s note", href: "/start" }}
      quietAction={{ label: "Read a week of real ones", href: "/notes" }}
    />
  );
}
