import type { Api } from "./data/api";
import type {
  HistoryItem,
  Me,
  NewNote,
  NoteChange,
  Problem,
  Result,
  SettingsChange,
} from "./data/types";
import { may, type NoteRight } from "./may";
import { isId, readKind, readRole } from "./query";
import { isEmail, maxWords } from "./words";

/* Everything that can be done, checked in the same order each time: who is it,
   is what they sent all right, may they. Then the door is asked. Anybody can
   send anything to an action, so nothing counts that only a page has checked,
   and every value is unknown until it is looked at. */

type Unknown<T> = { [Key in keyof T]?: unknown };

const maxIds = 100;

const no = (problem: Problem, fields?: Record<string, string>) =>
  ({ ok: false, problem, fields }) as const;

/** Only the name of the action and the problem, never what was sent. */
function log(name: string, problem: Problem) {
  if (problem === "failed") console.error(`${name}: ${problem}`);
}

function readWords(words: unknown, empty: string) {
  if (typeof words !== "string" || words.trim() === "") return { error: empty };
  if (words.length > maxWords)
    return { error: `That’s too long. ${maxWords} characters fit.` };
  return { words: words.trim() };
}

/** A line somebody typed, without what is round it. Undefined is not a line. */
const readLine = (text: unknown, max: number) =>
  typeof text === "string" && text.trim().length <= max
    ? text.trim()
    : undefined;
const isTime = (text: unknown): text is string =>
  typeof text === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(text);

type Read<T> = { value?: T; fields?: Record<string, string> };

function readYou(
  sent: Unknown<Record<string, unknown>>,
): Read<NonNullable<SettingsChange["you"]>> {
  const name = readLine(sent.name, 80);
  const phone = readLine(sent.phone, 40);
  const email = readLine(sent.email, 254);
  const fields = {
    ...(!name && { name: "They need something to call you." }),
    ...((phone === undefined || !/^[\d\s()+./-]*$/.test(phone)) && {
      phone: "That doesn’t look like a phone number.",
    }),
    ...((!email || !isEmail(email)) && {
      email: "That email isn’t finished. It needs an @ and an ending.",
    }),
  };
  if (!name || phone === undefined || !email || Object.keys(fields).length > 0)
    return { fields };
  return { value: { name, phone, email } };
}

function readPlace(
  sent: Unknown<Record<string, unknown>>,
): Read<NonNullable<SettingsChange["place"]>> {
  const name = readLine(sent.name, 60);
  const { nightEndsAt } = sent;
  if (!name) return { fields: { name: "It needs a name." } };
  if (!isTime(nightEndsAt)) return {};
  return { value: { name, nightEndsAt } };
}

function readNight({
  broken,
  questions,
  from,
}: Unknown<Record<string, unknown>>): Read<
  NonNullable<SettingsChange["night"]>
> {
  if (typeof broken !== "boolean" || typeof questions !== "boolean") return {};
  return isTime(from) ? { value: { broken, questions, from } } : {};
}

export function createChanges(api: Api) {
  async function run<T>(
    name: string,
    work: (me: Me) => Promise<Result<T>>,
  ): Promise<Result<T>> {
    let result: Result<T>;
    try {
      const me = await api.getMe();
      result = me.ok ? await work(me.data) : me;
    } catch {
      result = no("failed");
    }
    if (!result.ok) log(name, result.problem);
    return result;
  }

  /** What stops this person from doing it to one of these notes. */
  async function findObstacle(me: Me, what: NoteRight, ids: string[]) {
    const notes = await Promise.all(ids.map((id) => api.getNote(id)));
    for (const note of notes) {
      if (!note.ok) return note;
      if (!may(me, what, note.data.note.by.id)) return no("not-allowed");
    }
    return undefined;
  }

  const isIds = (ids: unknown): ids is string[] =>
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= maxIds &&
    ids.every(isId);

  return {
    markRead: (ids: unknown) =>
      run<void>("markRead", async () =>
        isIds(ids) ? api.markRead(ids) : no("invalid"),
      ),

    addNote: (sent: Unknown<NewNote>) =>
      run<{ id: string }>("addNote", async () => {
        const { words, error } = readWords(
          sent?.words,
          "Write what happened first.",
        );
        const kind = readKind(sent?.kind);
        const forWhom = sent?.for;
        const fields = {
          ...(error && { words: error }),
          ...(!kind && { kind: "Say what kind of note it is." }),
        };
        if (!words || !kind) return no("invalid", fields);
        if (forWhom !== undefined && !isId(forWhom)) return no("invalid");
        const urgent = sent.urgent === true;
        return api.addNote({ words, kind, for: forWhom, urgent });
      }),

    addAnswer: (id: unknown, text: unknown) =>
      run<HistoryItem>("addAnswer", async () => {
        const { words, error } = readWords(text, "Write something first.");
        if (!isId(id) || !words)
          return no("invalid", error ? { text: error } : undefined);
        return api.addAnswer(id, words);
      }),

    change: (id: unknown, sent: Unknown<NoteChange>) =>
      run<void>("change", async (me) => {
        if (!isId(id) || typeof sent !== "object" || sent === null)
          return no("invalid");
        const change: NoteChange = {};
        if (sent.words !== undefined) {
          const { words, error } = readWords(
            sent.words,
            "Something has to be left.",
          );
          if (!words)
            return no("invalid", error ? { words: error } : undefined);
          change.words = words;
        }
        if (sent.kind !== undefined) {
          change.kind = readKind(sent.kind);
          if (!change.kind) return no("invalid");
        }
        if (sent.for !== undefined) {
          if (sent.for !== null && !isId(sent.for)) return no("invalid");
          change.for = sent.for;
        }
        if (sent.status !== undefined) {
          if (sent.status !== "open" && sent.status !== "done")
            return no("invalid");
          change.status = sent.status;
        }
        const { status, ...others } = change;
        // Marking as done is for everybody. The rest isn't.
        if (Object.keys(others).length > 0) {
          const obstacle = await findObstacle(me, "change", [id]);
          if (obstacle) return obstacle;
        } else if (status === undefined) return no("invalid");
        return api.change(id, change);
      }),

    throwAway: (ids: unknown) =>
      run<void>("throwAway", async (me) => {
        if (!isIds(ids)) return no("invalid");
        return (
          (await findObstacle(me, "throw-away", ids)) ?? api.throwAway(ids)
        );
      }),

    bringBack: (ids: unknown) =>
      run<void>("bringBack", async (me) => {
        if (!isIds(ids)) return no("invalid");
        return (
          (await findObstacle(me, "throw-away", ids)) ?? api.bringBack(ids)
        );
      }),

    deleteThrownAway: (count: unknown) =>
      run<void>("deleteThrownAway", async (me) => {
        if (!Number.isInteger(count) || Number(count) < 1) return no("invalid");
        if (!may(me, "change-place")) return no("not-allowed");
        return api.deleteThrownAway(Number(count));
      }),

    /** One group of the settings, such as "you". */
    saveSettings: (group: unknown, sent: unknown) =>
      run<void>("saveSettings", async (me) => {
        if (typeof sent !== "object" || sent === null) return no("invalid");
        const values = sent as Record<string, unknown>;
        if (group === "place") {
          const { value, fields } = readPlace(values);
          if (!value) return no("invalid", fields);
          return may(me, "change-place")
            ? api.saveSettings({ place: value })
            : no("not-allowed");
        }
        if (group === "you") {
          const { value, fields } = readYou(values);
          return value
            ? api.saveSettings({ you: value })
            : no("invalid", fields);
        }
        if (group === "night") {
          const { value } = readNight(values);
          return value ? api.saveSettings({ night: value }) : no("invalid");
        }
        return no("invalid");
      }),

    invite: (email: unknown, role: unknown) =>
      run<void>("invite", async (me) => {
        const address = readLine(email, 254);
        const as = readRole(role);
        if (!address || !isEmail(address))
          return no("invalid", {
            email: "That email isn’t finished. It needs an @ and an ending.",
          });
        if (!as) return no("invalid");
        return may(me, "invite") ? api.invite(address, as) : no("not-allowed");
      }),
  };
}

/** What the form for a new note gets back. A note that got through leads away. */
export type NoteFormState = {
  problem?: Problem;
  fields?: Record<string, string>;
  /** What was sent, so that nothing is lost before the scripts have loaded either. */
  values?: { words: string; kind?: string; for?: string; urgent: boolean };
};

export function readNoteForm(form: FormData) {
  const get = (name: string) => {
    // Whoever posts to an action can send something else.
    const value = form instanceof FormData ? form.get(name) : undefined;
    return typeof value === "string" && value !== "" ? value : undefined;
  };
  const forWhom = get("for");
  return {
    words: get("words") ?? "",
    kind: get("kind"),
    for: forWhom === "all" ? undefined : forWhom,
    urgent: get("urgent") === "on",
  };
}
