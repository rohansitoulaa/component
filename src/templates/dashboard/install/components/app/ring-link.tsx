import { getButtonClass } from "@/library/button/button";
import type { PersonRef } from "../../lib/data/types";
import { getFirstName } from "../../lib/words";
import { getPhoneHref } from "./note-words";

/** Rings whoever a note is for. Nothing without a number, or for yourself. */
export function RingLink({
  person,
  meId,
  size,
  className,
}: {
  person?: PersonRef;
  meId: string;
  size?: "sm" | "md";
  className?: string;
}) {
  if (!person?.phone || person.id === meId) return null;
  return (
    <a
      href={getPhoneHref(person.phone)}
      className={getButtonClass({ variant: "outline", size, className })}
    >
      Ring {getFirstName(person.name)}
    </a>
  );
}
