"use server";

import { refresh } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { createChanges, readNoteForm, type NoteFormState } from "./changes";
import { api, as, has } from "./data/index";
import type {
  NoteChange,
  NoteQuery,
  Result,
  SettingsValues,
} from "./data/types";
import { getNotePath } from "./query";

/* What the pages can do. The checks are in lib/changes.ts. Each function here
   is an address that anybody can post to. */

const changes = createChanges(api, {
  as,
  rethrow: unstable_rethrow,
  knowsWriters: has.getWriters,
});

/** The page asks again, so it shows what is there now. */
function update<T>(result: Result<T>) {
  if (result.ok || result.problem === "moved") refresh();
  return result;
}

/** Only for `searchInAddress: false`. It changes nothing. */
export async function findNotes(query: NoteQuery) {
  return changes.findNotes(query);
}

/** The search that opens with Ctrl K. It changes nothing either. */
export async function find(words: string) {
  return changes.find(words);
}

export async function markRead(ids: string[]) {
  return update(await changes.markRead(ids));
}

export async function addAnswer(id: string, text: string, key?: string) {
  return update(await changes.addAnswer(id, text, key));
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

export async function deleteThrownAway(count: number) {
  return update(await changes.deleteThrownAway(count));
}

export async function saveSettings(group: string, values: SettingsValues) {
  return update(await changes.saveSettings(group, values));
}

export async function invite(email: string, role: string) {
  return update(await changes.invite(email, role));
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
  redirect(getNotePath(result.data.id), "replace");
}
