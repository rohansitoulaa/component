"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type DragEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface UploadedFile {
  file: File;
  /** Without `upload`, a file stays ready. */
  status: "ready" | "uploading" | "done" | "failed";
  /** Why it failed. */
  problem?: string;
  /** What `upload` returned. */
  result?: string;
}

type Item = Omit<UploadedFile, "status"> & {
  id: number;
  /** Refused files are shown with the reason, but never uploaded or sent. */
  status: UploadedFile["status"] | "refused";
  /** From 0 to 1. */
  progress: number;
};

export interface UploadControls {
  /** Aborted when the file is removed or the form is reset. */
  signal: AbortSignal;
  /** Moves the file's bar. Takes a number from 0 to 1. */
  onProgress: (progress: number) => void;
}

export interface FileUploadProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "value" | "defaultValue" | "onChange"
> {
  /** What the files are for. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Sends one file as soon as it's added. What it returns goes into the form under `name`, and the form waits for it. Throw an Error with a message people can read when it fails. */
  upload?: (file: File, controls: UploadControls) => Promise<string | void>;
  /** Called with the accepted files after one is added or removed, or its upload starts, finishes or fails. */
  onFilesChange?: (files: UploadedFile[]) => void;
  /** Takes more than one file. */
  multiple?: boolean;
  /** The most files allowed. */
  maxFiles?: number;
  /** The largest file allowed, in bytes. */
  maxSize?: number;
  /** Help shown inside the drop area, such as the types and sizes allowed. */
  hint?: ReactNode;
  /** What's wrong with the field as a whole. Problems with one file show on that file. */
  error?: string;
  /** Shows a star after the label when `required` is set. Turn it off where `required` comes and goes. */
  requiredMark?: boolean;
  /** Styles the outer element. The rest of the props go to the input. */
  className?: string;
}

export function FileUpload({
  label,
  upload,
  onFilesChange,
  multiple = true,
  maxFiles = Infinity,
  maxSize = Infinity,
  hint,
  error,
  className,
  id,
  ref,
  name,
  form,
  accept,
  disabled,
  "aria-describedby": describedBy,
  requiredMark = true,
  ...props
}: FileUploadProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const hintId = `${ownId}-hint`;
  const messageId = `${ownId}-message`;
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  /** The same list, for code that runs between two renders. */
  const latest = useRef(items);
  const lastId = useRef(0);
  /** The upload each file is on. An older one no longer counts. */
  const uploads = useRef(new Map<number, AbortController>());
  const [over, setOver] = useState(false);
  /** Said by screen readers. */
  const [news, setNews] = useState("");
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);

  function save(next: Item[]) {
    latest.current = next;
    setItems(next);
  }

  // An upload can finish long after the render it started in.
  const listener = useRef(onFilesChange);
  useEffect(() => {
    listener.current = onFilesChange;
  }, [onFilesChange]);

  /** Saves a list the page should hear about. */
  function change(next: Item[]) {
    save(next);
    listener.current?.(
      next.filter(isTaken).map(({ file, status, problem, result }) => ({
        file,
        status,
        problem,
        result,
      })),
    );
  }

  function patch(id: number, changes: Partial<Item>) {
    const before = latest.current.find((item) => item.id === id);
    const next = latest.current.map((item) =>
      item.id === id ? { ...item, ...changes } : item,
    );
    if (changes.status && changes.status !== before?.status) change(next);
    else save(next);
  }

  async function start({ id, file }: Item) {
    if (!upload) return;
    const controller = new AbortController();
    uploads.current.set(id, controller);
    const isCurrent = () => uploads.current.get(id) === controller;

    patch(id, { status: "uploading", progress: 0, problem: undefined });
    try {
      const result = await upload(file, {
        signal: controller.signal,
        onProgress: (progress) => {
          if (!isCurrent()) return;
          patch(id, { progress: Math.min(Math.max(progress, 0), 1) });
        },
      });
      if (!isCurrent()) return;
      patch(id, { status: "done", progress: 1, result: result ?? undefined });
      setNews(`${file.name} uploaded`);
    } catch (reason) {
      if (!isCurrent()) return;
      const problem =
        reason instanceof Error && reason.message
          ? reason.message
          : "Upload failed";
      patch(id, { status: "failed", problem });
      setNews(`${file.name}: ${problem}`);
    }
    uploads.current.delete(id);
  }

  function stop(id: number) {
    const controller = uploads.current.get(id);
    // Forget it first, so that aborting it isn't shown as a failure.
    uploads.current.delete(id);
    controller?.abort();
  }

  function add(files: File[]) {
    if (files.length === 0) return;
    const before = latest.current;
    const limit = multiple ? maxFiles : 1;
    let room = multiple ? limit - before.filter(isTaken).length : 1;
    const added = files.map((file): Item => {
      const problem =
        accept && !isAccepted(file, accept)
          ? "This type of file isn't accepted"
          : file.size > maxSize
            ? `Larger than ${toSize(maxSize)}`
            : room <= 0
              ? `Only ${limit} ${limit === 1 ? "file" : "files"} allowed`
              : undefined;
      if (!problem) room--;
      return {
        id: ++lastId.current,
        file,
        status: problem ? "refused" : upload ? "uploading" : "ready",
        progress: 0,
        problem,
      };
    });
    // A single file takes the place of the one before it, unless it's refused.
    const replaced = !multiple && added.some(isTaken);
    if (replaced) before.forEach((item) => stop(item.id));
    const kept = multiple ? before : replaced ? [] : before.filter(isTaken);
    change([...kept, ...added]);
    setNews(
      added
        .map(({ file, problem }) => `${file.name}: ${problem ?? "added"}`)
        .join(". "),
    );
    added.filter(isTaken).forEach(start);
  }

  /** Found by its id, because a removed row stays while it closes. */
  function getRemoveButton(item: Item | undefined) {
    return list.current?.querySelector<HTMLElement>(
      `[data-remove="${item?.id}"]`,
    );
  }

  function retry(item: Item) {
    // A removed row can still be pressed while it closes.
    if (!latest.current.some(({ id }) => id === item.id)) return;
    // Retry goes away once it's pressed.
    getRemoveButton(item)?.focus();
    start(item);
  }

  function remove(item: Item) {
    // The button that was pressed goes away, so focus moves to a neighbour.
    if (getRemoveButton(item)?.contains(document.activeElement)) {
      const index = latest.current.findIndex(({ id }) => id === item.id);
      const neighbour = latest.current[index + 1] ?? latest.current[index - 1];
      (getRemoveButton(neighbour) ?? input.current)?.focus();
    }
    stop(item.id);
    change(latest.current.filter(({ id }) => id !== item.id));
    setNews(`${item.file.name} removed`);
  }

  const reset = useEffectEvent(() => {
    latest.current.forEach((item) => stop(item.id));
    if (latest.current.length > 0) change([]);
    setNews("");
  });
  useEffect(() => {
    const owner = input.current?.form;
    let timer: ReturnType<typeof setTimeout>;
    // Later, because the page may still call the reset off.
    function onReset(event: Event) {
      timer = setTimeout(() => {
        if (!event.defaultPrevented) reset();
      });
    }
    owner?.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      owner?.removeEventListener("reset", onReset);
    };
  }, [form]);

  useEffect(() => {
    const running = uploads.current;
    return () => {
      running.forEach((controller) => controller.abort());
      running.clear();
    };
  }, []);

  // The input holds the same files as the list, so a plain form sends them and
  // `required` knows whether there are any. Progress leaves them as they are.
  const held = useRef<File[]>([]);
  useEffect(() => {
    const files = items.filter(isTaken).map(({ file }) => file);
    const same =
      files.length === held.current.length &&
      files.every((file, index) => file === held.current[index]);
    if (same || !input.current) return;
    held.current = files;
    setFiles(input.current, items);
  }, [items]);

  // The form waits for the uploads, or it would be sent without them.
  const waiting = items.some(({ status }) => status === "uploading");
  const failed = items.some(({ status }) => status === "failed");
  useEffect(() => {
    if (!upload) return;
    input.current?.setCustomValidity(
      waiting
        ? "Wait until the upload is done."
        : failed
          ? "Retry or remove the file that failed to upload."
          : "",
    );
  }, [upload, waiting, failed]);

  function hasFiles(event: DragEvent) {
    return (
      !input.current?.matches(":disabled") &&
      event.dataTransfer.types.includes("Files")
    );
  }

  return (
    <div className={cn("w-full text-left", className)}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          {label}
          {props.required && requiredMark && <span aria-hidden> *</span>}
        </label>
      )}
      <div
        onDragOver={(event) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
          setOver(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node)) return;
          setOver(false);
        }}
        onDrop={(event) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          setOver(false);
          add([...event.dataTransfer.files]);
        }}
        className={cn(
          "relative flex flex-col items-center gap-1 rounded-lg border border-dashed border-input bg-card p-5 text-center text-card-foreground transition-colors duration-(--duration) ease-(--ease) not-has-[input:disabled]:hover:border-foreground has-[input:disabled]:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-0 has-focus-visible:outline-foreground motion-reduce:duration-150",
          error && "border-destructive",
          over && "border-solid border-foreground bg-muted",
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mb-1 size-6 text-muted-foreground"
        >
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
          <path
            d="M12 15V4m-4 4 4-4 4 4"
            className={cn(
              "transition-[translate] duration-(--duration) ease-(--ease) motion-reduce:transition-none",
              over && "-translate-y-0.5",
            )}
          />
        </svg>
        <span aria-hidden className="text-base font-medium">
          <span className="pointer-coarse:hidden">
            Drop {multiple ? "files" : "a file"} here or browse
          </span>
          <span className="hidden pointer-coarse:inline">
            Choose {multiple ? "files" : "a file"}
          </span>
        </span>
        {hint && (
          <span
            id={hintId}
            className="max-w-full text-sm text-pretty wrap-anywhere text-muted-foreground"
          >
            {hint}
          </span>
        )}
        {/* The real input covers the area, so clicking and the keyboard work
            as in any file input. */}
        <input
          {...props}
          ref={input}
          id={inputId}
          form={form}
          type="file"
          // Uploaded files are sent as what `upload` returned.
          name={upload ? undefined : name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => {
            const chosen = [...(event.target.files ?? [])];
            // Choosing again replaces the input's files, so put them back.
            setFiles(event.target, latest.current);
            add(chosen);
          }}
          aria-invalid={error ? true : props["aria-invalid"]}
          aria-describedby={joinIds(
            describedBy,
            hint && hintId,
            error && messageId,
          )}
          className="absolute inset-0 size-full cursor-pointer text-base opacity-0 disabled:cursor-not-allowed"
        />
      </div>
      <div
        id={messageId}
        aria-live="polite"
        className="text-sm text-pretty wrap-anywhere"
      >
        {error && (
          <p className="mt-1.5 text-destructive transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:-translate-y-1 starting:opacity-0">
            {error}
          </p>
        )}
      </div>
      <ul ref={list} aria-label="Files">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{
                height: 0,
                opacity: 0,
                transition: reducedMotion
                  ? {
                      opacity: { duration: 0.15 },
                      height: { duration: 0, delay: 0.15 },
                    }
                  : { duration: 0.15 },
              }}
              transition={{
                duration: 0.2,
                ease: [0.22, 1, 0.36, 1],
                ...(reducedMotion && { height: { duration: 0 } }),
              }}
              className="overflow-hidden"
            >
              <Row
                item={item}
                disabled={disabled}
                onRemove={() => remove(item)}
                onRetry={() => retry(item)}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {upload &&
        name &&
        items.map(
          ({ id, result }) =>
            result !== undefined && (
              <input
                key={id}
                type="hidden"
                name={name}
                value={result}
                form={form}
                disabled={disabled}
              />
            ),
        )}
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}

function Row({
  item: { id, file, status, progress, problem },
  disabled,
  onRemove,
  onRetry,
}: {
  item: Item;
  disabled?: boolean;
  onRemove: () => void;
  onRetry: () => void;
}) {
  // Short and without spaces, or it's just a name with a dot in it.
  const [, ending = ""] = /^.+(\.[^\s.]{1,8})$/.exec(file.name) ?? [];
  const split = file.name.length - ending.length;
  const buttonClass =
    "cursor-pointer rounded-md transition-[color,background-color,scale] duration-(--duration) ease-(--ease) motion-safe:enabled:active:scale-95 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed motion-reduce:transition-[color,background-color] motion-reduce:duration-150";

  return (
    // As tall in every step: a name with a line under it.
    <div className="flex min-h-12 items-center gap-2 pt-2">
      <div className="min-w-0 grow">
        <div className="flex items-baseline gap-2 text-sm">
          {/* A long name is cut in the middle, so its ending stays readable. */}
          <span title={file.name} className="flex min-w-0 grow font-medium">
            <span className="truncate">{file.name.slice(0, split)}</span>
            <span className="shrink-0">{ending}</span>
          </span>
          {/* Wide enough for both, so the name keeps its width. */}
          <span className="min-w-14 shrink-0 text-right text-muted-foreground tabular-nums">
            {status === "uploading"
              ? `${Math.round(progress * 100)}%`
              : toSize(file.size)}
          </span>
        </div>
        {problem ? (
          <p className="text-sm text-pretty wrap-anywhere text-destructive">
            {problem}
          </p>
        ) : (
          status !== "ready" && (
            // As tall as a line of text, so a problem fits in its place.
            <div className="flex h-5 items-center">
              <div
                role="progressbar"
                aria-label={file.name}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                className="h-1 w-full overflow-hidden rounded-full bg-secondary forced-colors:border"
              >
                <div
                  className="h-full origin-left bg-primary transition-[scale] duration-(--duration) ease-(--ease) motion-reduce:transition-none forced-colors:bg-[Highlight]"
                  style={{ scale: `${progress} 1` }}
                />
              </div>
            </div>
          )
        )}
      </div>
      {status === "failed" && (
        <button
          type="button"
          disabled={disabled}
          onClick={onRetry}
          className={cn(
            buttonClass,
            "h-9 shrink-0 px-2.5 text-sm font-semibold whitespace-nowrap pointer-coarse:h-11",
          )}
        >
          Retry
        </button>
      )}
      {/* The place of the tick is there before it is. */}
      {status === "uploading" && <span className="size-4 shrink-0" />}
      {status === "done" && (
        <svg
          aria-label="Uploaded"
          role="img"
          viewBox="0 0 16 16"
          className="size-4 shrink-0 text-primary"
        >
          <path
            d="m3 8.5 3.5 3.5L13 5"
            pathLength={1}
            strokeDasharray={1}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-[stroke-dashoffset] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:[stroke-dashoffset:1] motion-reduce:starting:opacity-0 motion-reduce:starting:[stroke-dashoffset:0]"
          />
        </svg>
      )}
      <button
        type="button"
        data-remove={id}
        aria-label={`Remove ${file.name}`}
        disabled={disabled}
        onClick={onRemove}
        className={cn(
          buttonClass,
          "grid size-9 shrink-0 place-items-center pointer-coarse:size-11 text-muted-foreground hover:text-foreground",
        )}
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4">
          <path
            d="m4 4 8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}

function isTaken(item: Item): item is Item & UploadedFile {
  return item.status !== "refused";
}

function setFiles(input: HTMLInputElement, items: Item[]) {
  const transfer = new DataTransfer();
  items.filter(isTaken).forEach(({ file }) => transfer.items.add(file));
  input.files = transfer.files;
}

/** The file picker filters by itself, but a dropped file can be anything. */
function isAccepted(file: File, accept: string) {
  return accept.split(",").some((entry) => {
    const rule = entry.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

function toSize(bytes: number) {
  if (bytes < 1000) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let size = bytes / 1000;
  let unit = 0;
  while (size >= 999.5 && unit < units.length - 1) {
    size /= 1000;
    unit++;
  }
  return `${Number(size.toFixed(size < 10 ? 1 : 0))} ${units[unit]}`;
}

/** Plain, because cn drops an id that looks like a class it knows. */
function joinIds(...ids: unknown[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}
