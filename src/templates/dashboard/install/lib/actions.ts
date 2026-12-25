"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createChanges, readNoteForm, type NoteFormState } from "./changes";
import { api } from "./data/index";
import type { NoteChange, Result } from "./data/types";

/* What the pages can do. The checks are in lib/changes.ts. Each function here
   is an address that anybody can post to. */

const changes = createChanges(api);

/** The page asks again, so it shows what is there now. */
function update<T>(result: Result<T>) {
  if (result.ok) refresh();
  return result;
}

export async function markRead(ids: string[]) {
  return update(await changes.markRead(ids));
}

export async function addAnswer(id: string, text: string) {
  return update(await changes.addAnswer(id, text));
}

export async function change(id: string, to: NoteChange) {
  return update(await changes.change(id, to));
}

export async function throwAway(ids: string[]) {
  return update(await changes.throwAway(ids));
}

export async function bringBack(ids: string[]) {
  return update(await changes.bringBack(ids));
}

export async function sendNote(
  _: NoteFormState,
  form: FormData,
): Promise<NoteFormState> {
  const values = readNoteForm(form);
  const result = await changes.addNote(values);
  if (!result.ok) {
    return { problem: result.problem, fields: result.fields, values };
  }
  refresh();
  redirect(`/notes/${result.data.id}`, "replace");
}
