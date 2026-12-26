import type { Me, PersonId } from "./data/types";

/** What depends on who wrote the note. */
export type NoteRight = "change" | "throw-away";
/** What is the same on every page. */
export type PlaceRight =
  | "see-week"
  | "invite"
  /** Its name, its nights, and what is deleted for good. */
  | "change-place";

type Somebody = Pick<Me, "id" | "role">;

/**
 * Who may do what. The pages leave a button out with it, and the actions and
 * the door refuse with it. Reading, writing, answering and marking as done is
 * for everybody.
 */
export function may(me: Somebody, what: PlaceRight): boolean;
export function may(me: Somebody, what: NoteRight, writer?: PersonId): boolean;
export function may(
  me: Somebody,
  what: NoteRight | PlaceRight,
  writer?: PersonId,
) {
  switch (what) {
    case "change":
    case "throw-away":
      return me.role === "owner" || me.role === "lead" || me.id === writer;
    case "see-week":
      return me.role === "owner" || me.role === "lead";
    case "invite":
    case "change-place":
      return me.role === "owner";
  }
}
