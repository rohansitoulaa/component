import { app } from "../../lib/app";
import type { PersonRef } from "../../lib/data/types";
import { texts } from "../../lib/texts";
import { capitalize } from "../../lib/words";

/** Nobody by name first, and then the others. */
export const getChoices = (people: PersonRef[], meId: string) => [
  { value: "all", label: app.who.for?.nobody ?? texts.frame.everybody },
  ...people.map(({ id, name }) => ({
    value: id,
    label: id === meId ? capitalize(texts.frame.you) : name,
  })),
];
