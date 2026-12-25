import type { Me, PersonId } from "./data/types";

/**
 * Who may do what. The pages leave a button out with it, and the actions refuse
 * with it. Reading, writing, answering and marking as done is for everybody.
 */
export function may(
  me: Pick<Me, "id" | "role">,
  what: "change" | "throw-away",
  /** Who wrote the note. */
  writer: PersonId,
) {
  switch (what) {
    case "change":
    case "throw-away":
      return me.role === "owner" || me.role === "lead" || me.id === writer;
  }
}
