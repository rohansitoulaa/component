import { getButtonClass } from "@/library/button/button";
import type { PersonRef } from "../../lib/data/types";
import { texts } from "../../lib/texts";
import { getFirstName, getPhoneHref } from "../../lib/words";

/** Whether there is a number, and it isn't your own. */
export const canRing = (person: PersonRef | undefined, meId: string) =>
  Boolean(person?.phone) && person?.id !== meId;

/** Rings whoever a note is for. Nothing without a number, or for yourself. */
export function RingLink({
  person,
  meId,
  variant = "outline",
  size,
  className,
}: {
  person?: PersonRef;
  meId: string;
  variant?: "primary" | "outline";
  size?: "sm" | "md";
  className?: string;
}) {
  if (!person?.phone || !canRing(person, meId)) return null;
  return (
    <a
      href={getPhoneHref(person.phone)}
      className={getButtonClass({ variant, size, className })}
    >
      {texts.frame.getRing(getFirstName(person.name))}
    </a>
  );
}
