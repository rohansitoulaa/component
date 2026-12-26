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
  aside: "What you typed is still here.",
  takeAside: "Put it back",
  refused: "Not sent.",
  unknown: "We don’t know if this went out.",
  noteUnknown: "We don’t know if this was added.",
  check: "Check",
  checking: "Asking.",
  stillUnknown: "Still no answer.",
  takeBack: "Put it back in the field",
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
  /** As people call the customer, such as "Imogen". */
  recipientName: string;
  /** Gets only what is for the customer. The field is empty at once. Done means that the app has it and the thread shows how it goes. Give back a problem if it certainly didn't go out, and the words return. Let it fail if no answer came. */
  onSend: (message: OutgoingMessage) => Promise<Refusal | void>;
  /** Gets only what is for the team. Without it there is no choice of readers. */
  onNote?: (note: OutgoingNote) => Promise<Refusal | void>;
  /** Asks what became of one without an answer. It must not send it. */
  onCheck?: (id: string, reader: MessageReader) => Promise<"sent" | "failed">;
  /** Sends one file ahead, and gives back what the app calls it. Without it there are no files. */
  onUpload?: (file: File, upload: MessageUpload) => Promise<string>;
  /** What the assistant suggests. It is put in only while the field is empty and nobody is in it, and is offered otherwise. */
  draft?: MessageDraft;
  /** Called when a draft is thrown away. */
  onDraftClear?: (id: string) => void;
  defaultReader?: MessageReader;
  onReaderChange?: (reader: MessageReader) => void;
  /** What was typed before, for each reader. */
  defaultText?: Partial<Record<MessageReader, string>>;
  /** Called while typing, so that the app can keep it. */
  onTextChange?: (text: string, reader: MessageReader) => void;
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

export function MessageBox({
  recipientName,
  onSend,
  onNote,
  onCheck,
  onUpload,
  draft,
  onDraftClear,
  defaultReader = "customer",
  onReaderChange,
  defaultText,
  onTextChange,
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
}: MessageBoxProps) {
  const words = { ...defaultLabels, ...labels };
  const groupName = useId();
  const [chosen, setChosen] = useState(defaultReader);
  const reader = onNote ? chosen : "customer";
  const [standing, setStanding] = useState<Record<MessageReader, Standing>>({
    customer: defaultText?.customer || draft ? "filled" : "empty",
    team: defaultText?.team ? "filled" : "empty",
  });

  const shared = {
    words,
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
      defaultText: defaultText?.[which],
      onTextChange: (text: string) => onTextChange?.(text, which),
      onStandingChange: (next: Standing) =>
        setStanding((all) => ({ ...all, [which]: next })),
    };
  }

  return (
    <div
      {...props}
      className={cn(
        "@container w-full min-w-0 text-base text-foreground",
        className,
      )}
    >
      <div
        className={cn(
          "rounded-xl border transition-colors duration-150 has-[textarea:focus]:border-foreground",
          // The same as in the thread: what goes to nobody is dashed.
          reader === "team"
            ? "border-dashed border-input bg-muted"
            : "border-input bg-card text-card-foreground",
        )}
      >
        {onNote && (
          <fieldset className="grid grid-cols-2 gap-1 p-1.5 noscript:hidden @lg:flex">
            <legend className="sr-only">{words.readers}</legend>
            {(["customer", "team"] as const).map((each) => (
              <label
                key={each}
                className={cn(
                  "flex min-h-10 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-center text-sm font-semibold text-balance wrap-anywhere select-none [-webkit-tap-highlight-color:transparent] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring pointer-coarse:min-h-11",
                  each !== reader &&
                    "text-muted-foreground hover:text-foreground",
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
                  onChange={() => {
                    setChosen(each);
                    onReaderChange?.(each);
                  }}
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
          isShown={reader === "customer" && !closedText}
          label={readers.customer}
          placeholder={words.customerPlaceholder(recipientName)}
          sendLabel={words.send}
          // Shorter where it would run over the edge.
          longSendLabel={
            recipientName.length <= 20 ? words.sendTo(recipientName) : undefined
          }
          laterLabel={words.sendLater}
          goingText={offline ? words.waiting : words.sending}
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
            isNote
            isShown={reader === "team"}
            label={readers.team}
            placeholder={words.teamPlaceholder}
            sendLabel={words.addNote}
            laterLabel={words.addLater}
            goingText={offline ? words.waiting : words.adding}
            unknownText={words.noteUnknown}
            onOut={({ id, text, files }) => onNote({ id, text, files })}
            action={noteAction}
            name="note"
          />
        )}
      </div>
    </div>
  );
}

type Attached = {
  key: number;
  file: File;
  state: "uploading" | "done" | "failed";
  progress: number;
  result?: string;
};

/** What is in the field, with everything that belongs to it. */
type Content = {
  text: string;
  files: readonly Attached[];
  /** What the assistant had written, until the field is empty once. */
  draft?: MessageDraft;
  /** Set when it comes back, with the words it belongs to. */
  tried?: { id: string; text: string; files: string };
};
const nothing: Content = { text: "", files: [] };
const isEmpty = ({ text, files }: Content) =>
  text.trim() === "" && files.length === 0;
const nameFiles = (files: readonly Attached[]) =>
  files.map(({ key }) => key).join();

/** One without an answer. */
type Open = {
  id: string;
  content: Content;
  state: "unknown" | "checking" | "stillUnknown";
};

/** What came back stands before what was typed since. */
function join(back: Content, now: Content): Content {
  if (isEmpty(now)) return back;
  return {
    text: [back.text, now.text].filter((text) => text.trim()).join("\n"),
    files: [...back.files, ...now.files],
    draft: back.draft ?? now.draft,
  };
}

function Writing({
  words,
  isNote = false,
  isShown,
  label,
  placeholder,
  sendLabel,
  longSendLabel,
  laterLabel,
  goingText,
  unknownText,
  defaultText = "",
  onTextChange,
  onStandingChange,
  draft,
  onDraftClear,
  onOut,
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
  isNote?: boolean;
  isShown: boolean;
  label: string;
  placeholder: string;
  sendLabel: string;
  longSendLabel?: string;
  laterLabel: string;
  goingText: string;
  unknownText: string;
  defaultText?: string;
  onTextChange: (text: string) => void;
  onStandingChange: (standing: Standing) => void;
  draft?: MessageDraft;
  onDraftClear?: (id: string) => void;
  onOut: (message: OutgoingMessage) => Promise<Refusal | void>;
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
  const fieldId = useId();
  const linesId = `${fieldId}-lines`;
  const field = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const lastKey = useRef(0);
  const uploads = useRef(new Map<number, AbortController>());
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const [content, setContent] = useState<Content>(() =>
    draft && defaultText === ""
      ? { text: draft.text, files: [], draft }
      : { ...nothing, text: defaultText },
  );
  /** The same, but known at once: a second press comes before the next render. */
  const now = useRef(content);
  /** What somebody typed before they took the suggestion. */
  const [aside, setAside] = useState<Content>();
  const [offered, setOffered] = useState(
    draft && defaultText !== "" ? draft : undefined,
  );
  const [seenDraft, setSeenDraft] = useState(draft?.id);
  const [isInField, setIsInField] = useState(false);
  const [open, setOpen] = useState<readonly Open[]>([]);
  const [problem, setProblem] = useState<string>();
  const [said, setSaid] = useState("");
  const [isOver, setIsOver] = useState(false);

  const { text, files } = content;

  function change(next: Content) {
    // Once it was empty, what comes next is somebody's own.
    const kept = isEmpty(next) ? { ...next, draft: undefined } : next;
    const { text: before } = now.current;
    now.current = kept;
    setContent(kept);
    if (kept.text !== before) onTextChange(kept.text);
  }

  // A draft never lands under somebody's hands or on their words, and never
  // takes the place of one they may just have read.
  if (draft?.id !== seenDraft) {
    setSeenDraft(draft?.id);
    const isFree = isEmpty(content) && !aside && !isInField;
    setOffered(draft && !isFree ? draft : undefined);
    if (draft && isFree) setContent({ text: draft.text, files: [], draft });
  }
  useLayoutEffect(() => {
    if (now.current === content) return;
    now.current = content;
    onTextChange(content.text);
  });

  const standing =
    problem || open.length > 0
      ? "trouble"
      : isEmpty(content)
        ? "empty"
        : "filled";
  const tellStanding = useEffectEvent(onStandingChange);
  useEffect(() => tellStanding(standing), [standing]);

  // What was typed before the scripts came is in the field, but not here.
  const start = useRef(content.text);
  useLayoutEffect(() => {
    const typed = field.current?.value ?? "";
    if (typed === start.current) return;
    const next = { ...now.current, text: typed };
    now.current = next;
    setContent(next);
  }, []);

  useLayoutEffect(() => {
    const area = field.current;
    if (!area || CSS.supports("field-sizing", "content")) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }, [text, isShown]);

  useEffect(() => {
    const running = uploads.current;
    return () => running.forEach((upload) => upload.abort());
  }, []);

  /* Files. They may be in the field, set aside or on their way back. */

  function changeFile(key: number, next: Partial<Attached>) {
    const fix = (all: Content): Content => ({
      ...all,
      files: all.files.map((each) =>
        each.key === key ? { ...each, ...next } : each,
      ),
    });
    now.current = fix(now.current);
    setContent(now.current);
    setAside((all) => all && fix(all));
  }

  async function upload({ key, file }: Pick<Attached, "key" | "file">) {
    if (!onUpload) return;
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
      const short = shorten(file.name);
      if (now.current.files.length + taken.length >= maxFiles) {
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
        lastKey.current += 1;
        const key = lastKey.current;
        taken.push({ key, file, state: "uploading", progress: 0 });
      }
    }
    setProblem(problems.join(" ") || undefined);
    if (taken.length === 0) return;
    change({ ...now.current, files: [...now.current.files, ...taken] });
    taken.forEach(upload);
  }

  function removeFile(key: number) {
    uploads.current.get(key)?.abort();
    uploads.current.delete(key);
    change({
      ...now.current,
      files: now.current.files.filter((each) => each.key !== key),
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
    ? words.waitingFor(shorten(loadingFile.file.name))
    : brokenFile
      ? words.fixFile(shorten(brokenFile.file.name))
      : tooMany > 0
        ? words.tooLong(tooMany)
        : undefined;

  /** The words return, with what was sent and its id. */
  function bringBack(id: string, back: Content) {
    const tried = { id, text: back.text.trim(), files: nameFiles(back.files) };
    change(join({ ...back, tried }, now.current));
  }

  async function send() {
    const sent = now.current;
    if (isEmpty(sent)) {
      field.current?.focus();
      return;
    }
    if (hold) {
      setProblem(undefined);
      return;
    }
    const body = sent.text.trim();
    const { tried } = sent;
    const isSame =
      tried?.text === body && tried.files === nameFiles(sent.files);
    const id = tried && isSame ? tried.id : makeId();
    const message: OutgoingMessage = {
      id,
      text: body,
      files: sent.files.map(({ file, result = "" }) => ({
        name: file.name,
        size: file.size,
        type: file.type,
        result,
      })),
    };
    if (sent.draft) {
      message.draftId = sent.draft.id;
      message.wasChanged = sent.draft.text.trim() !== body;
    }
    // Empty at once, so that a second press has nothing to send.
    change(aside ?? nothing);
    setAside(undefined);
    setProblem(undefined);
    setSaid(goingText);
    try {
      const refusal = await onOut(message);
      if (!refusal) return;
      bringBack(id, sent);
      setProblem(`${words.refused} ${refusal.problem}`);
    } catch {
      setOpen((all) => [...all, { id, content: sent, state: "unknown" }]);
    }
    setSaid("");
  }

  async function check(id: string) {
    const mark = (state: Open["state"]) =>
      setOpen((all) =>
        all.map((each) => (each.id === id ? { ...each, state } : each)),
      );
    const asked = open.find((each) => each.id === id);
    if (!onCheck || !asked || asked.state === "checking") return;
    mark("checking");
    try {
      const result = await onCheck(id, isNote ? "team" : "customer");
      if (result === "failed") {
        bringBack(id, asked.content);
        setProblem(words.refused);
      }
      close(id);
    } catch {
      mark("stillUnknown");
    }
  }

  function close(id: string) {
    const row = document.activeElement?.closest("[data-open]");
    setOpen((all) => all.filter((each) => each.id !== id));
    // Only if the focus was on what goes now.
    if (row?.getAttribute("data-open") === id) {
      field.current?.focus({ preventScroll: true });
    }
  }

  /* Suggestions */

  function takeOffer() {
    if (!offered) return;
    if (!isEmpty(now.current)) setAside(now.current);
    change({ text: offered.text, files: [], draft: offered });
    setOffered(undefined);
    field.current?.focus();
  }

  function clearDraft() {
    if (content.draft) onDraftClear?.(content.draft.id);
    change(aside ?? nothing);
    setAside(undefined);
    field.current?.focus();
  }

  function takeAside() {
    if (!aside) return;
    change(join(aside, now.current));
    setAside(undefined);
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

  const isDraft = content.draft !== undefined;
  const isChanged = isDraft && content.draft?.text.trim() !== text.trim();
  const line = hold ?? (isEmpty(content) ? undefined : getLengthText?.(text));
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
        !isShown && (action ? "hidden noscript:flex" : "hidden"),
        // It has nowhere to go without them.
        !action && "noscript:hidden",
        isOver && "outline-2 -outline-offset-4 outline-ring outline-dashed",
      )}
    >
      <div aria-live="polite">
        {open.map(({ id, content: { text: body, files: sent }, state }) => (
          <div
            key={id}
            data-open={id}
            className="mx-1.5 mt-1.5 rounded-lg border border-input bg-background px-3 py-2 text-foreground"
          >
            <p className="line-clamp-3 whitespace-pre-line wrap-anywhere">
              {body || sent.map(({ file }) => file.name).join(", ")}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm/6">
              <p className="text-pretty text-destructive">
                {state === "checking"
                  ? words.checking
                  : `${unknownText}${state === "stillUnknown" ? ` ${words.stillUnknown}` : ""}`}
              </p>
              {onCheck && (
                // It stays while it asks, so that the focus does too.
                <LineButton
                  aria-disabled={state === "checking"}
                  onClick={() => check(id)}
                >
                  {words.check}
                </LineButton>
              )}
              {(!onCheck || state === "stillUnknown") && (
                <LineButton
                  onClick={() => {
                    const back = open.find((each) => each.id === id);
                    if (back) bringBack(id, back.content);
                    close(id);
                  }}
                >
                  {words.takeBack}
                </LineButton>
              )}
            </div>
          </div>
        ))}
      </div>
      <div id={linesId} aria-live="polite" className="px-3">
        {offered && (
          <Line
            text={words.offer}
            action={words.takeOffer}
            onAction={takeOffer}
          />
        )}
        {isDraft && (
          <Line
            text={isChanged ? words.changedDraft : words.draft}
            action={words.clearDraft}
            onAction={clearDraft}
          />
        )}
        {aside && (
          <Line
            text={words.aside}
            action={isDraft ? undefined : words.takeAside}
            onAction={takeAside}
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
          change({ ...now.current, text: event.target.value });
          setProblem(undefined);
          setSaid("");
        }}
        onFocus={() => setIsInField(true)}
        onBlur={() => setIsInField(false)}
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
        className="block field-sizing-content max-h-[min(8lh+1rem,40svh)] min-h-[calc(1lh+1rem)] w-full min-w-0 resize-none overscroll-contain bg-transparent px-3 py-2 text-base wrap-anywhere placeholder:text-muted-foreground placeholder:opacity-100 focus:outline-hidden"
      />
      {files.length > 0 && (
        <ul className="flex flex-col gap-1 px-3 pb-1 text-sm/6">
          {files.map(({ key, file, state, progress }) => (
            <li key={key} className="flex min-h-8 items-center gap-3">
              <span className="min-w-0 truncate" title={file.name}>
                <bdi>{file.name}</bdi>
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
                    : toSize(file.size)}
              </span>
              <span className="ms-auto flex shrink-0 items-center gap-3">
                {state === "failed" && (
                  <LineButton onClick={() => upload({ key, file })}>
                    {words.retryFile}
                  </LineButton>
                )}
                <button
                  type="button"
                  aria-label={words.removeFile(file.name)}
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
