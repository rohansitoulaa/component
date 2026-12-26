"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";

export type MessageReader = "customer" | "team";

export type SentFile = {
  name: string;
  /** In bytes. */
  size: number;
  type: string;
  /** What `onUpload` gave back. */
  result: string;
};

export type OutgoingNote = {
  /** The conversation it was written in. */
  conversationId: string;
  /** The same when the same words are sent again, so that the server can keep them from going out twice. */
  id: string;
  text: string;
  files: SentFile[];
};

export type OutgoingMessage = OutgoingNote & {
  /** The assistant's draft it began as. Then the assistant is the writer, and whoever pressed the button only sent it. */
  draftId?: string;
  /** Somebody changed that draft first. */
  wasChanged?: boolean;
};

export type MessageDraft = { id: string; text: string };

/** What stands in a field or beside it, with all that belongs to it. */
export type KeptMessage = {
  text: string;
  files: SentFile[];
  /** What the assistant had written. The mark goes wherever the words go. */
  draft?: MessageDraft;
  /** It was sent before. The same again has the same id. */
  tried?: { id: string; as: string };
};

/** Something beside the field. It only goes in when somebody puts it in. */
export type KeptRow = KeptMessage & {
  key: string;
  state: "aside" | "refused" | "unknown";
  problem?: string;
};

/** Everything one reader's field holds. It is plain data, so it can be stored as JSON. */
export type KeptWriting = {
  field?: KeptMessage;
  rows: KeptRow[];
  /** The last suggestion that was put in. It isn't offered again. */
  usedDraft?: string;
};

/** One that went wrong when its box was no longer there to say so. */
export type UnsettledMessage = {
  conversationId: string;
  reader: MessageReader;
  /** The words of a Message Thread: it certainly didn't go out, or nobody knows. */
  state: "failed" | "unknown";
  reason?: string;
  message: OutgoingMessage;
};

/** Why the server didn't take it. It certainly didn't go out. */
export type Refusal = { problem: string };

export interface MessageUpload {
  /** Aborted when the file is taken out. */
  signal: AbortSignal;
  /** From 0 to 1. */
  onProgress: (progress: number) => void;
}

const defaultLabels = {
  readers: "Who reads this",
  toCustomer: (name: string) => `Text to ${name}`,
  toTeam: "Note for the team",
  /** Said after a reader who isn't chosen, but has words waiting. */
  hasText: "not empty",
  /** Said after a reader who isn't chosen, when something went wrong there. */
  hasTrouble: "didn’t go",
  customerPlaceholder: (name: string) => `${name} reads this`,
  teamPlaceholder: "Only your team reads this",
  send: "Send",
  sendTo: (name: string) => `Send to ${name}`,
  addNote: "Add the note",
  sendLater: "Send when online",
  addLater: "Add when online",
  keepOpen: "Keep this page open.",
  /** For screen readers, once it has left the field. */
  sending: "Sending.",
  adding: "Adding the note.",
  waiting: "Not sent yet. It goes when you’re back online.",
  draft: "The assistant wrote this. Read it before it goes.",
  changedDraft: "The assistant wrote this, and you changed it.",
  clearDraft: "Clear",
  offer: "The assistant has a suggestion.",
  takeOffer: "Put it in",
  /** Under words of the assistant beside the field. */
  asideDraft: "The assistant wrote this.",
  /** What screen readers call the list beside the field. */
  beside: "Not sent, and not in the field",
  putBack: "Put it back",
  throwAway: "Throw it away",
  refused: "Not sent.",
  noteRefused: "Not added.",
  unknown: "We don’t know if this went out.",
  noteUnknown: "We don’t know if this was added.",
  check: "Check",
  checking: "Asking.",
  stillUnknown: "Still no answer.",
  addFile: "Add a file",
  removeFile: (name: string) => `Take out ${name}`,
  retryFile: "Try again",
  fileFailed: "didn’t upload",
  waitingFor: (name: string) => `Waiting for ${name}`,
  fixFile: (name: string) => `${name} didn’t upload. Try again or take it out.`,
  tooBig: (name: string, size: string, most: string) =>
    `${name} is ${size}. ${most} is the most.`,
  empty: (name: string) => `${name} is empty.`,
  wrongType: (name: string) => `${name} is a kind of file we can’t send.`,
  tooMany: (most: number) => `${most} files is the most.`,
  tooLong: (count: number) =>
    count === 1 ? "1 character too many." : `${count} characters too many.`,
};
export type MessageBoxLabels = typeof defaultLabels;

export interface MessageBoxProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "children"
> {
  /** Whose conversation this is. Another id has fields of its own, so words for one never stand in the box of the next. */
  conversationId: string;
  /** As people call the customer, such as "Imogen". */
  recipientName: string;
  /** Gets only what is for the customer. The field is empty at once. Done means that the app has it and the thread shows how it goes. Give back a problem if it certainly didn't go out. Let it fail if no answer came. Either way the words wait beside the field. */
  onSend: (message: OutgoingMessage) => Promise<Refusal | void>;
  /** Gets only what is for the team. Without it there is no choice of readers. */
  onNote?: (note: OutgoingNote) => Promise<Refusal | void>;
  /** Called when one goes wrong after the box has moved on to another conversation or is gone. Put it into the thread, with its `id`: nobody else says so. */
  onUnsettled: (message: UnsettledMessage) => void;
  /** Asks what became of one without an answer. It must not send it. */
  onCheck?: (id: string, reader: MessageReader) => Promise<"sent" | "failed">;
  /** Sends one file ahead, and gives back what the app calls it. Without it there are no files. */
  onUpload?: (file: File, upload: MessageUpload) => Promise<string>;
  /** What the assistant suggests. It stands in the field when a conversation opens with nothing in it. One that comes later is offered. */
  draft?: MessageDraft;
  /** Called when a draft is thrown away. */
  onDraftClear?: (id: string) => void;
  defaultReader?: MessageReader;
  onReaderChange?: (reader: MessageReader) => void;
  /** What `onKeep` gave for this conversation. Read when it opens. */
  defaultKept?: Partial<Record<MessageReader, KeptWriting>>;
  /** Called with every change. What is being sent isn't in it, because `onSend` has that. */
  onKeep?: (
    kept: KeptWriting,
    reader: MessageReader,
    conversationId: string,
  ) => void;
  /** Nothing goes out now. The words on the button say so. */
  offline?: boolean;
  /** The app keeps what waits, also when the page is closed. */
  keepsWaiting?: boolean;
  /** The keys that send. Enter alone makes a new line, because a text can't be taken back. */
  sendWith?: "ctrl-enter" | "enter";
  /** The most characters of a text. More can be typed, but not sent. */
  maxLength?: number;
  /** A line about the text, such as "This goes as 3 texts." */
  getLengthText?: (text: string) => string | undefined;
  /** The kinds of files, as in a file field. */
  accept?: string;
  /** In bytes. */
  maxFileSize?: number;
  maxFiles?: number;
  /** Takes the place of the field for the customer, and says why nobody can write. Notes stay. */
  closedText?: ReactNode;
  /** Where the text for the customer is posted without scripts, as `text`. */
  action?: string;
  /** Where a note is posted without scripts, as `note`. */
  noteAction?: string;
  labels?: Partial<MessageBoxLabels>;
}

/** `crypto.randomUUID` is only there on secure pages. */
const makeId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

/** How it is in one of the two fields. */
type Standing = "empty" | "filled" | "trouble";

const subscribeToNothing = () => () => {};
/** False in the server's HTML, and until the scripts have taken over. */
const useReady = () =>
  useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

const both = ["customer", "team"] as const;

export function MessageBox({
  conversationId,
  defaultKept,
  onKeep,
  defaultReader = "customer",
  onReaderChange,
  ...props
}: MessageBoxProps) {
  // It stays when the conversation changes: a note isn't suddenly a text.
  const [reader, setReader] = useState(defaultReader);
  /** What stood in the others while this box has been open. */
  const [shelf, setShelf] = useState<
    Readonly<Record<string, MessageBoxProps["defaultKept"]>>
  >({});
  return (
    <Conversation
      {...props}
      key={conversationId}
      conversationId={conversationId}
      kept={shelf[conversationId] ?? defaultKept}
      onKeep={(kept, which) => {
        setShelf((all) => ({
          ...all,
          [conversationId]: {
            ...(all[conversationId] ?? defaultKept),
            [which]: kept,
          },
        }));
        onKeep?.(kept, which, conversationId);
      }}
      chosen={reader}
      onChoose={(next) => {
        setReader(next);
        onReaderChange?.(next);
      }}
    />
  );
}

function Conversation({
  conversationId,
  kept,
  onKeep,
  chosen,
  onChoose,
  onUnsettled,
  recipientName,
  onSend,
  onNote,
  onCheck,
  onUpload,
  draft,
  onDraftClear,
  offline = false,
  keepsWaiting = true,
  sendWith = "ctrl-enter",
  maxLength,
  getLengthText,
  accept,
  maxFileSize = Infinity,
  maxFiles = 10,
  closedText,
  action,
  noteAction,
  labels,
  className,
  ...props
}: Omit<
  MessageBoxProps,
  "defaultKept" | "onKeep" | "defaultReader" | "onReaderChange"
> & {
  kept: MessageBoxProps["defaultKept"];
  onKeep: (kept: KeptWriting, reader: MessageReader) => void;
  chosen: MessageReader;
  onChoose: (reader: MessageReader) => void;
}) {
  const words = { ...defaultLabels, ...labels };
  const groupName = useId();
  const box = useRef<HTMLDivElement>(null);
  const reader = onNote ? chosen : "customer";
  const ready = useReady();
  const [standing, setStanding] = useState<Record<MessageReader, Standing>>({
    customer: getStanding(begin(kept?.customer, draft)),
    team: getStanding(begin(kept?.team)),
  });

  const [first] = useState(() => ({
    customer: begin(kept?.customer, draft).field.text,
    team: begin(kept?.team).field.text,
  }));

  /** What was typed before the scripts came. If the team was chosen, it is a note, never a text. */
  function readEarly(which: MessageReader, root?: Element | null): Early {
    const read = (each: MessageReader) =>
      root?.querySelector<HTMLTextAreaElement>(
        `textarea[name="${each === "team" ? "note" : "text"}"]`,
      )?.value ?? first[each];
    const isMoved =
      isTeamChecked(root) &&
      read("customer") !== first.customer &&
      read("team") === first.team;
    if (!isMoved) return { text: read(which) };
    return which === "team"
      ? { text: read("customer"), isMoved }
      : { text: first.customer };
  }
  const isTeamChecked = (root?: Element | null) =>
    Boolean(root?.querySelector('input[value="team"]:checked'));
  const chooseEarly = useEffectEvent(() => {
    if (isTeamChecked(box.current) && reader !== "team") onChoose("team");
  });
  useLayoutEffect(() => chooseEarly(), []);

  const shared = {
    words,
    conversationId,
    onUnsettled,
    onCheck,
    onUpload,
    offline,
    keepsWaiting,
    sendWith,
    accept,
    maxFileSize,
    maxFiles,
  };
  const readers = {
    customer: words.toCustomer(recipientName),
    team: words.toTeam,
  };

  function follow(which: MessageReader) {
    return {
      kept: kept?.[which],
      onKeep: (next: KeptWriting) => onKeep(next, which),
      onStandingChange: (next: Standing) =>
        setStanding((all) => ({ ...all, [which]: next })),
    };
  }

  return (
    <div
      {...props}
      ref={box}
      data-message-box
      className={cn(
        "@container w-full min-w-0 text-base text-foreground",
        className,
      )}
    >
      <div
        className={cn(
          "rounded-xl border transition-colors duration-150 has-[textarea:focus]:border-foreground",
          // Without scripts there would only be an empty frame.
          !action && !noteAction && !closedText && "noscript:hidden",
          // The same as in the thread: what goes to nobody is dashed.
          reader === "team"
            ? "border-dashed border-input bg-muted"
            : "border-input bg-card text-card-foreground",
        )}
      >
        {onNote && (
          <fieldset
            // Pressed before the scripts are there, it would show one reader
            // and send to the other.
            disabled={!ready}
            className="grid grid-cols-2 gap-1 p-1.5 noscript:hidden @lg:flex"
          >
            <legend className="sr-only">{words.readers}</legend>
            {both.map((each) => (
              <label
                key={each}
                className={cn(
                  "flex min-h-10 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg px-3 has-disabled:cursor-default py-1.5 text-center text-sm font-semibold text-balance wrap-anywhere select-none [-webkit-tap-highlight-color:transparent] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring pointer-coarse:min-h-11",
                  each !== reader &&
                    "text-muted-foreground hover:text-foreground has-disabled:opacity-50",
                  each === reader &&
                    (each === "customer"
                      ? "bg-primary text-primary-foreground"
                      : "bg-foreground text-background"),
                )}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={each}
                  checked={each === reader}
                  onChange={() => onChoose(each)}
                  className="sr-only"
                />
                {readers[each]}
                {each !== reader && standing[each] === "filled" && (
                  <>
                    <span
                      aria-hidden
                      className="size-1.5 shrink-0 rounded-full bg-current"
                    />
                    <span className="sr-only">, {words.hasText}</span>
                  </>
                )}
                {each !== reader && standing[each] === "trouble" && (
                  <span className="font-normal text-destructive">
                    {words.hasTrouble}
                  </span>
                )}
              </label>
            ))}
          </fieldset>
        )}
        {/* Two forms, each with its own words and its own way out. So a note
            can't take the way to the customer. */}
        {closedText && (
          <p
            className={cn(
              "p-3 text-pretty wrap-anywhere text-muted-foreground",
              reader !== "customer" && "hidden noscript:block",
            )}
          >
            {closedText}
          </p>
        )}
        {/* Closed, it stays, with what was typed in it. */}
        <Writing
          {...shared}
          {...follow("customer")}
          readEarly={(root) => readEarly("customer", root)}
          isShown={reader === "customer"}
          isClosed={Boolean(closedText)}
          label={readers.customer}
          placeholder={words.customerPlaceholder(recipientName)}
          sendLabel={words.send}
          // Shorter where it would run over the edge.
          longSendLabel={
            recipientName.length <= 20 ? words.sendTo(recipientName) : undefined
          }
          laterLabel={words.sendLater}
          goingText={offline ? words.waiting : words.sending}
          refusedText={words.refused}
          unknownText={words.unknown}
          draft={draft}
          onDraftClear={onDraftClear}
          maxLength={maxLength}
          getLengthText={getLengthText}
          onOut={onSend}
          action={closedText ? undefined : action}
          name="text"
        />
        {onNote && (
          <Writing
            {...shared}
            {...follow("team")}
            readEarly={(root) => readEarly("team", root)}
            isNote
            isShown={reader === "team"}
            label={readers.team}
            placeholder={words.teamPlaceholder}
            sendLabel={words.addNote}
            laterLabel={words.addLater}
            goingText={offline ? words.waiting : words.adding}
            refusedText={words.noteRefused}
            unknownText={words.noteUnknown}
            onOut={onNote}
            action={noteAction}
            name="note"
          />
        )}
      </div>
    </div>
  );
}

type Attached = {
  key: string;
  name: string;
  size: number;
  type: string;
  state: "uploading" | "done" | "failed";
  progress: number;
  result?: string;
  /** Not there any more once it was kept. */
  file?: File;
};

/** What is in the field, with everything that belongs to it. */
type Content = Omit<KeptMessage, "files"> & { files: readonly Attached[] };
type Row = Content & Omit<KeptRow, keyof KeptMessage>;
/** All that one reader's field and what lies beside it hold. */
type Writing = { field: Content; rows: readonly Row[]; usedDraft?: string };
type Early = { text: string; isMoved?: boolean };

const nothing: Content = { text: "", files: [] };
const isEmpty = ({ text, files }: Content) =>
  text.trim() === "" && files.length === 0;
/** As a field gives it back. */
const toLines = (text: string) => text.replace(/\r\n?/g, "\n");

/** What makes it the same message when it is sent again. */
const sign = ({ text, files }: Content) =>
  JSON.stringify([text.trim(), files.map(({ result }) => result)]);

/** For `kept`. A file that hasn't gone ahead can't be kept. */
const toKept = ({ text, files, draft, tried }: Content): KeptMessage => ({
  text,
  files: files.flatMap(({ name, size, type, result }) =>
    result === undefined ? [] : { name, size, type, result },
  ),
  draft,
  tried,
});
const fromKept = ({ text, files, draft, tried }: KeptMessage): Content => ({
  text: toLines(text),
  files: files.map((file) => ({
    ...file,
    key: makeKey(),
    state: "done",
    progress: 1,
  })),
  draft,
  tried,
});

let lastKey = 0;
const makeKey = () => `${(lastKey += 1)}`;

/** A suggestion only stands in the field if nothing else is there. */
function begin(kept: KeptWriting | undefined, draft?: MessageDraft): Writing {
  const rows = (kept?.rows ?? []).map(({ key, state, problem, ...row }) => ({
    ...fromKept(row),
    key,
    state,
    problem,
  }));
  if (kept?.field) return { ...kept, field: fromKept(kept.field), rows };
  const isFree = rows.length === 0 && draft && draft.id !== kept?.usedDraft;
  return isFree
    ? {
        field: { ...nothing, text: toLines(draft.text), draft },
        rows,
        usedDraft: draft.id,
      }
    : { field: nothing, rows, usedDraft: kept?.usedDraft };
}

const getStanding = ({ field, rows }: Writing): Standing =>
  rows.some(({ state }) => state !== "aside")
    ? "trouble"
    : isEmpty(field) && rows.length === 0
      ? "empty"
      : "filled";

/** Whether a good piece of the suggestion is in it, such as after cut and paste. */
function hasWordsOf({ text: draft }: MessageDraft, text: string) {
  const words = toLines(draft).trim();
  const size = Math.min(24, words.length);
  if (size < 12) return text.trim() === words;
  for (let at = 0; at <= words.length - size; at++) {
    if (text.includes(words.slice(at, at + size))) return true;
  }
  return false;
}

function Writing({
  words,
  conversationId,
  isNote = false,
  isShown,
  isClosed = false,
  label,
  placeholder,
  sendLabel,
  longSendLabel,
  laterLabel,
  goingText,
  refusedText,
  unknownText,
  kept,
  onKeep,
  readEarly,
  onStandingChange,
  draft,
  onDraftClear,
  onOut,
  onUnsettled,
  onCheck,
  onUpload,
  offline,
  keepsWaiting,
  sendWith,
  maxLength = Infinity,
  getLengthText,
  accept,
  maxFileSize,
  maxFiles,
  action,
  name,
}: {
  words: MessageBoxLabels;
  conversationId: string;
  isNote?: boolean;
  isShown: boolean;
  /** Nobody can write, but what went wrong is still said. */
  isClosed?: boolean;
  label: string;
  placeholder: string;
  sendLabel: string;
  longSendLabel?: string;
  laterLabel: string;
  goingText: string;
  refusedText: string;
  unknownText: string;
  kept?: KeptWriting;
  onKeep: (kept: KeptWriting) => void;
  readEarly: (root?: Element | null) => Early;
  onStandingChange: (standing: Standing) => void;
  draft?: MessageDraft;
  onDraftClear?: (id: string) => void;
  onOut: (message: OutgoingMessage) => Promise<Refusal | void>;
  onUnsettled: (message: UnsettledMessage) => void;
  onCheck?: MessageBoxProps["onCheck"];
  onUpload?: MessageBoxProps["onUpload"];
  offline: boolean;
  keepsWaiting: boolean;
  sendWith: "ctrl-enter" | "enter";
  maxLength?: number;
  getLengthText?: (text: string) => string | undefined;
  accept?: string;
  maxFileSize: number;
  maxFiles: number;
  action?: string;
  name: string;
}) {
  const which = isNote ? "team" : "customer";
  const fieldId = useId();
  const linesId = `${fieldId}-lines`;
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const uploads = useRef(new Map<string, AbortController>());
  const isHere = useRef(false);
  const ready = useReady();

  const [writing, setWriting] = useState(() => begin(kept, draft));
  /** The same, but known at once: a second press comes before the next render. */
  const now = useRef(writing);
  /** The last suggestion in the field, and whose words each text in it was. Undo brings them back after the field was empty. */
  const lastDraft = useRef(writing.field.draft);
  const writers = useRef(new Map([[writing.field.text, writing.field.draft]]));
  /** Those without an answer that are being asked about, or were in vain. */
  const [asked, setAsked] = useState<Record<string, "now" | "in vain">>({});
  const [problem, setProblem] = useState<string>();
  const [said, setSaid] = useState("");
  const [isOver, setIsOver] = useState(false);

  const { rows } = writing;
  const { text, files } = writing.field;
  const offered =
    draft && draft.id !== writing.usedDraft && !isClosed ? draft : undefined;

  function change(next: Partial<Writing>) {
    const all = { ...now.current, ...next };
    now.current = all;
    setWriting(all);
    onKeep({
      field: isEmpty(all.field) ? undefined : toKept(all.field),
      rows: all.rows.map(({ key, state, problem: why, ...row }) => ({
        ...toKept(row),
        key,
        state,
        problem: why,
      })),
      usedDraft: all.usedDraft,
    });
  }

  /** Puts something else into the field. Only a press does this, never an answer, a suggestion or the time. It is on the screen before anything else can be pressed. */
  function replace(content: Content, next: Partial<Writing> = {}) {
    if (content.draft) lastDraft.current = content.draft;
    writers.current.set(content.text, content.draft);
    flushSync(() => {
      change({ ...next, field: content });
      setProblem(undefined);
    });
  }

  /** Whatever a hand, undo or a paste has made of the field. */
  function type(typed: string, isUndo = false) {
    const before = now.current.field;
    const last = lastDraft.current;
    let writer = before.draft;
    if (typed.trim() === "") writer = undefined;
    else if (last && isUndo) {
      writer = writers.current.has(typed)
        ? writers.current.get(typed)
        : (writer ?? last);
    } else if (last && !writer && hasWordsOf(last, typed)) writer = last;
    // In doubt it stays the assistant's.
    if (last && !writers.current.get(typed)) {
      writers.current.set(typed, writer);
    }
    change({ field: { ...before, text: typed, draft: writer } });
  }

  const standing = getStanding(writing);
  const tellStanding = useEffectEvent(onStandingChange);
  useEffect(() => tellStanding(standing), [standing]);

  const takeEarly = useEffectEvent(() => {
    const before = now.current;
    const { text: typed, isMoved } = readEarly(
      // Its own ref isn't there yet when the fields look.
      field.current?.closest("[data-message-box]"),
    );
    if (typed === before.field.text) return;
    if (!isMoved) {
      type(typed);
      return;
    }
    change({
      field: { ...nothing, text: typed },
      rows: [...before.rows, ...setAside(before.field)],
    });
    // The other field is about to go, and may have had the focus.
    if (document.activeElement?.matches("textarea")) {
      requestAnimationFrame(() => field.current?.focus());
    }
  });
  useLayoutEffect(() => {
    isHere.current = true;
    takeEarly();
    const running = uploads.current;
    return () => {
      isHere.current = false;
      running.forEach((upload) => upload.abort());
    };
  }, []);

  useLayoutEffect(() => {
    const area = field.current;
    if (!area || CSS.supports("field-sizing", "content")) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }, [text, isShown]);

  /* Files. They may be in the field or beside it. */

  function changeFile(key: string, next: Partial<Attached>) {
    const fix = <T extends Content>(content: T): T => ({
      ...content,
      files: content.files.map((each) =>
        each.key === key ? { ...each, ...next } : each,
      ),
    });
    change({
      field: fix(now.current.field),
      rows: now.current.rows.map(fix),
    });
  }

  async function upload({ key, file }: Pick<Attached, "key" | "file">) {
    if (!onUpload || !file) return;
    const controller = new AbortController();
    uploads.current.set(key, controller);
    const { signal } = controller;
    changeFile(key, { state: "uploading", progress: 0 });
    try {
      const result = await onUpload(file, {
        signal,
        onProgress: (progress) => {
          if (!signal.aborted) changeFile(key, { progress });
        },
      });
      if (!signal.aborted) changeFile(key, { state: "done", result });
    } catch {
      if (!signal.aborted) changeFile(key, { state: "failed" });
    }
  }

  function addFiles(list: FileList | null) {
    if (!onUpload || !list || list.length === 0) return;
    const taken: Attached[] = [];
    const problems: string[] = [];
    for (const file of list) {
      const fullName = cleanName(file.name);
      const short = shorten(fullName);
      if (now.current.field.files.length + taken.length >= maxFiles) {
        problems.push(words.tooMany(maxFiles));
        break;
      }
      if (file.size === 0) problems.push(words.empty(short));
      else if (!fits(file, accept)) problems.push(words.wrongType(short));
      else if (file.size > maxFileSize) {
        problems.push(
          words.tooBig(short, toSize(file.size), toSize(maxFileSize)),
        );
      } else {
        taken.push({
          key: makeKey(),
          name: fullName,
          size: file.size,
          type: file.type,
          file,
          state: "uploading",
          progress: 0,
        });
      }
    }
    setProblem(problems.join(" ") || undefined);
    if (taken.length === 0) return;
    const { field: content } = now.current;
    change({ field: { ...content, files: [...content.files, ...taken] } });
    taken.forEach(upload);
  }

  function removeFile(key: string) {
    uploads.current.get(key)?.abort();
    uploads.current.delete(key);
    const { field: content } = now.current;
    change({
      field: {
        ...content,
        files: content.files.filter((each) => each.key !== key),
      },
    });
    setProblem(undefined);
    // Its button goes, so the focus goes to the field.
    field.current?.focus();
  }

  /* Out */

  const loadingFile = files.find(({ state }) => state === "uploading");
  const brokenFile = files.find(({ state }) => state === "failed");
  const tooMany = text.trim().length - maxLength;
  const hold = loadingFile
    ? words.waitingFor(shorten(loadingFile.name))
    : brokenFile
      ? words.fixFile(shorten(brokenFile.name))
      : tooMany > 0
        ? words.tooLong(tooMany)
        : undefined;

  async function send() {
    // Something else may have changed the field without saying so. What is
    // seen goes out, and nothing else.
    const seen = field.current?.value;
    if (seen !== undefined && seen !== now.current.field.text) type(seen);
    const sent = now.current.field;
    if (isEmpty(sent)) {
      field.current?.focus();
      return;
    }
    if (hold) {
      setProblem(undefined);
      return;
    }
    const as = sign(sent);
    const id = sent.tried?.as === as ? sent.tried.id : makeId();
    const body = sent.text.trim();
    const message: OutgoingMessage = {
      conversationId,
      id,
      text: body,
      files: toKept(sent).files,
    };
    if (sent.draft) {
      message.draftId = sent.draft.id;
      message.wasChanged = toLines(sent.draft.text).trim() !== body;
    }
    // Empty at once, and it stays empty: a second press has nothing to send.
    replace(nothing);
    setSaid(goingText);
    let refusal: Refusal | void = undefined;
    let isUnknown = false;
    try {
      refusal = await onOut(message);
    } catch {
      isUnknown = true;
    }
    if (!refusal && !isUnknown) return;
    const reason = refusal?.problem;
    if (!isHere.current) {
      onUnsettled({
        conversationId,
        reader: which,
        state: isUnknown ? "unknown" : "failed",
        reason,
        message,
      });
      return;
    }
    setSaid("");
    change({
      rows: [
        ...now.current.rows,
        {
          ...sent,
          tried: { id, as },
          key: id,
          state: isUnknown ? "unknown" : "refused",
          problem: reason,
        },
      ],
    });
  }

  async function check({ key, tried }: Row) {
    if (!onCheck || !tried || asked[key] === "now") return;
    setAsked((all) => ({ ...all, [key]: "now" }));
    try {
      const result = await onCheck(tried.id, which);
      if (!isHere.current) return;
      if (result === "sent") {
        dropRow(key);
        return;
      }
      change({
        rows: now.current.rows.map((row) =>
          row.key === key ? { ...row, state: "refused" } : row,
        ),
      });
    } catch {
      setAsked((all) => ({ ...all, [key]: "in vain" }));
    }
  }

  /* Beside the field */

  const list = useRef<HTMLUListElement>(null);

  function dropRow(key: string) {
    const row = document.activeElement?.closest("[data-row]");
    const hadFocus =
      row?.getAttribute("data-row") === key && list.current?.contains(row);
    change({ rows: now.current.rows.filter((row) => row.key !== key) });
    // Only if the focus was on what goes now.
    if (hadFocus) field.current?.focus({ preventScroll: true });
  }

  /** The two change places, so that nothing is joined and nothing is lost. */
  function putBack(key: string) {
    const back = now.current.rows.find((row) => row.key === key);
    if (!back) return;
    replace(
      {
        text: back.text,
        files: back.files,
        draft: back.draft,
        tried: back.tried,
      },
      {
        rows: [
          ...now.current.rows.filter((row) => row !== back),
          ...setAside(now.current.field),
        ],
      },
    );
    field.current?.focus();
  }

  function throwAway(row: Row) {
    row.files.forEach(({ key }) => uploads.current.get(key)?.abort());
    dropRow(row.key);
    field.current?.focus();
  }

  function takeOffer() {
    if (!offered) return;
    replace(
      { ...nothing, text: toLines(offered.text), draft: offered },
      {
        rows: [...now.current.rows, ...setAside(now.current.field)],
        usedDraft: offered.id,
      },
    );
    field.current?.focus();
  }

  function clearDraft() {
    const { draft: cleared } = now.current.field;
    replace(nothing);
    if (cleared) onDraftClear?.(cleared.id);
    field.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    const isCtrl = event.ctrlKey || event.metaKey;
    const isPlain =
      sendWith === "enter" &&
      !event.shiftKey &&
      !event.altKey &&
      // A phone has no other key for a new line.
      !matchMedia("(pointer: coarse)").matches;
    if (!isCtrl && !isPlain) return;
    event.preventDefault();
    // Held down, it would send again and again.
    if (!event.repeat) send();
  }

  const { draft: own } = writing.field;
  const isChanged = own && toLines(own.text).trim() !== text.trim();
  const line =
    hold ?? (isEmpty(writing.field) ? undefined : getLengthText?.(text));
  const drop = onUpload && {
    onDragOver: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      setIsOver(true);
    },
    onDragLeave: () => setIsOver(false),
    onDrop: (event: DragEvent) => {
      setIsOver(false);
      if (event.dataTransfer.files.length === 0) return;
      event.preventDefault();
      addFiles(event.dataTransfer.files);
    },
  };

  return (
    <>
      {/* It is there from the start, so that what comes into it is read out. */}
      <div aria-live="polite" className={cn(!isShown && "hidden")}>
        {rows.length > 0 && (
          <ul
            ref={list}
            aria-label={words.beside}
            className="flex max-h-[22svh] flex-col [@media(min-height:38rem)]:max-h-[34svh] gap-1.5 overflow-y-auto overscroll-contain p-1.5"
          >
            {rows.map((row) => (
              <Beside
                key={row.key}
                row={row}
                words={words}
                status={
                  row.state === "refused"
                    ? `${refusedText} ${row.problem ?? ""}`
                    : row.state === "unknown"
                      ? unknownText
                      : undefined
                }
                asked={asked[row.key]}
                onCheck={onCheck && (() => check(row))}
                onPutBack={isClosed ? undefined : () => putBack(row.key)}
                onThrowAway={() => throwAway(row)}
              />
            ))}
          </ul>
        )}
      </div>
      <form
        {...drop}
        method="post"
        action={action}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className={cn(
          "flex flex-col rounded-xl",
          (!isShown || isClosed) &&
            (action ? "hidden noscript:flex" : "hidden"),
          // It has nowhere to go without them.
          !action && "noscript:hidden",
          isOver && "outline-2 -outline-offset-4 outline-ring outline-dashed",
        )}
      >
        <div id={linesId} aria-live="polite" className="px-3">
          {offered && (
            <Line
              text={words.offer}
              action={words.takeOffer}
              onAction={takeOffer}
            />
          )}
          {own && (
            <Line
              text={isChanged ? words.changedDraft : words.draft}
              action={words.clearDraft}
              onAction={clearDraft}
            />
          )}
        </div>
        <label
          htmlFor={fieldId}
          className="sr-only noscript:not-sr-only noscript:px-3 noscript:pt-3 noscript:text-sm noscript:font-semibold"
        >
          {label}
        </label>
        <textarea
          ref={field}
          id={fieldId}
          name={name}
          value={text}
          dir="auto"
          placeholder={placeholder}
          aria-describedby={linesId}
          aria-invalid={tooMany > 0 || undefined}
          enterKeyHint="enter"
          onChange={(event) => {
            const { inputType } = event.nativeEvent as InputEvent;
            type(event.target.value, inputType?.startsWith("history"));
            setProblem(undefined);
            setSaid("");
          }}
          onKeyDown={onKeyDown}
          onPaste={(event) => {
            // Text from an office program comes with a picture of itself.
            if (!onUpload || event.clipboardData.types.includes("text/plain")) {
              return;
            }
            if (event.clipboardData.files.length > 0) {
              event.preventDefault();
              addFiles(event.clipboardData.files);
            }
          }}
          // One line is 1lh. The rest is the padding.
          className={cn(
            "block field-sizing-content min-h-[calc(1lh+1rem)] w-full min-w-0 resize-none overscroll-contain bg-transparent px-3 py-2 text-base wrap-anywhere placeholder:text-muted-foreground placeholder:opacity-100 focus:outline-hidden", // Above a phone's keyboard there is little room for both.
            rows.length > 0
              ? "max-h-[min(8lh+1rem,25svh)]"
              : "max-h-[min(8lh+1rem,40svh)]",
          )}
        />
        {files.length > 0 && (
          <ul className="flex flex-col gap-1 px-3 pb-1 text-sm/6">
            {files.map(({ key, file, name: called, size, state, progress }) => (
              <li key={key} className="flex min-h-8 items-center gap-3">
                <span className="min-w-0 wrap-anywhere" title={called}>
                  <bdi>{shorten(called)}</bdi>
                </span>
                <span
                  className={cn(
                    "shrink-0 text-muted-foreground tabular-nums",
                    state === "failed" && "text-destructive",
                  )}
                >
                  {state === "failed"
                    ? words.fileFailed
                    : state === "uploading"
                      ? `${Math.round(progress * 100)}%`
                      : toSize(size)}
                </span>
                <span className="ms-auto flex shrink-0 items-center gap-3">
                  {state === "failed" && (
                    <LineButton onClick={() => upload({ key, file })}>
                      {words.retryFile}
                    </LineButton>
                  )}
                  <button
                    type="button"
                    aria-label={words.removeFile(called)}
                    onClick={() => removeFile(key)}
                    className="relative grid size-8 cursor-pointer touch-manipulation place-items-center rounded-lg text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
                  >
                    <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                      <path
                        d="m4 4 8 8m0-8-8 8"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex min-h-13 flex-wrap items-center gap-x-3 gap-y-1 p-1.5">
          {onUpload && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => picker.current?.click()}
                className="h-10 noscript:hidden pointer-coarse:h-11"
              >
                {words.addFile}
              </Button>
              <input
                ref={picker}
                type="file"
                multiple
                hidden
                accept={accept}
                onChange={(event) => {
                  addFiles(event.target.files);
                  // The same file can be chosen again.
                  event.target.value = "";
                }}
              />
            </>
          )}
          <div
            role="status"
            className="min-w-0 flex-1 basis-32 px-1.5 text-sm empty:basis-0 empty:px-0 text-pretty wrap-anywhere text-muted-foreground"
          >
            {problem ? (
              <span className="text-destructive">{problem}</span>
            ) : (
              (line ?? (offline && !keepsWaiting ? words.keepOpen : undefined))
            )}
          </div>
          <Button
            type="submit"
            variant={isNote ? "outline" : "primary"}
            // Before that it would post to this page, and the words be lost.
            disabled={!ready && !action}
            aria-disabled={hold ? true : undefined}
            aria-keyshortcuts="Control+Enter"
            // The field keeps the focus, and a phone its keyboard.
            onMouseDown={(event) => event.preventDefault()}
            // The second half of a double click that began on something else.
            onClick={(event) => {
              if (event.detail > 1) event.preventDefault();
            }}
            className={cn(
              "ms-auto disabled:opacity-100 pointer-coarse:h-11",
              isNote && "border-input",
              hold && "cursor-not-allowed opacity-50",
            )}
          >
            {offline ? (
              laterLabel
            ) : longSendLabel ? (
              <>
                <span className="@md:hidden">{sendLabel}</span>
                <span className="hidden @md:inline">{longSendLabel}</span>
              </>
            ) : (
              sendLabel
            )}
          </Button>
        </div>
        <p aria-live="polite" className="sr-only">
          {said}
        </p>
      </form>
    </>
  );
}

/** Before the field's own words are replaced, they go beside it. */
const setAside = (content: Content): Row[] =>
  isEmpty(content)
    ? []
    : [{ ...content, key: `aside-${makeId()}`, state: "aside" }];

function Beside({
  row: { key, text, files, draft, state },
  words,
  status,
  asked,
  onCheck,
  onPutBack,
  onThrowAway,
}: {
  row: Row;
  words: MessageBoxLabels;
  status?: string;
  asked?: "now" | "in vain";
  onCheck?: () => void;
  onPutBack?: () => void;
  onThrowAway: () => void;
}) {
  const id = useId();
  const isUnknown = state === "unknown";
  // As long as it may still have gone out, asking comes first.
  const isSettled = !isUnknown || !onCheck || asked === "in vain";
  return (
    <li
      data-row={key}
      className="rounded-lg border border-input bg-background px-3 py-2 text-foreground"
    >
      <p
        id={id}
        dir="auto"
        className="line-clamp-2 whitespace-pre-line wrap-anywhere"
      >
        {text}
      </p>
      {files.length > 0 && (
        <ul className="text-sm/6 text-muted-foreground">
          {files.map(({ key: file, name }) => (
            <li key={file} className="wrap-anywhere">
              <bdi>{shorten(name)}</bdi>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-x-4 text-sm/6">
        {draft && <p className="text-muted-foreground">{words.asideDraft}</p>}
        {status && (
          <p className="text-pretty wrap-anywhere text-destructive">
            {asked === "now"
              ? words.checking
              : `${status}${isUnknown && asked ? ` ${words.stillUnknown}` : ""}`}
          </p>
        )}
        {isUnknown && onCheck && (
          // It stays while it asks, so that the focus does too.
          <LineButton
            aria-disabled={asked === "now"}
            aria-describedby={id}
            onClick={onCheck}
          >
            {words.check}
          </LineButton>
        )}
        {isSettled && onPutBack && (
          <LineButton aria-describedby={id} onClick={onPutBack}>
            {words.putBack}
          </LineButton>
        )}
        {!isUnknown && (
          <LineButton aria-describedby={id} onClick={onThrowAway}>
            {words.throwAway}
          </LineButton>
        )}
      </div>
    </li>
  );
}

function Line({
  text,
  action,
  onAction,
}: {
  text: string;
  action?: string;
  onAction: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-1 text-sm/6">
      <p className="text-pretty text-muted-foreground">{text}</p>
      {action && <LineButton onClick={onAction}>{action}</LineButton>}
    </div>
  );
}

function LineButton(props: ComponentProps<"button">) {
  return (
    <button
      {...props}
      type="button"
      className="relative shrink-0 cursor-pointer touch-manipulation rounded-sm text-sm/6 font-semibold whitespace-nowrap underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:decoration-2 aria-disabled:cursor-default aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-2.5"
    />
  );
}

/** 2202009 becomes 2.1 MB. */
function toSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const inKb = bytes / 1024;
  if (inKb < 1000) return `${Math.max(1, Math.round(inKb))} KB`;
  return `${Number((inKb / 1024).toFixed(1))} MB`;
}

/** Hidden characters that turn the direction can make an .exe look like a .jpg. */
const cleanName = (name: string) =>
  name.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "");

/** The end of a long name says what kind of file it is. */
const shorten = (name: string) =>
  name.length > 40 ? `${name.slice(0, 26)}…${name.slice(-10)}` : name;

/** Dropped and pasted files don't go through the browser's own check. */
function fits({ name, type }: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((each) => {
    const kind = each.trim().toLowerCase();
    if (kind.startsWith(".")) return name.toLowerCase().endsWith(kind);
    if (kind.endsWith("/*")) return type.startsWith(kind.slice(0, -1));
    return type === kind;
  });
}
