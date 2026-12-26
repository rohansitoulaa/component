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
  type Dispatch,
  type FormEvent,
  type ReactNode,
  type SetStateAction,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { ConfirmDialog } from "@/library/confirm-dialog/confirm-dialog";
import { Select, type SelectOption } from "@/library/select/select";
import { Switch } from "@/library/switch/switch";
import { TextArea } from "@/library/text-area/text-area";
import { TextField } from "@/library/text-field/text-field";

type Common = {
  /** What it is saved as. Different in every group. */
  name: string;
  label: string;
  hint?: ReactNode;
};

export type SettingsField = Common &
  (
    | {
        type?: "text" | "email" | "tel" | "url";
        /** What is saved now. */
        value: string;
        /** Said when it is left empty. Without it, it may be. */
        required?: string;
        autoComplete?: string;
        /** Shares its row with the next narrow one, where there is room. */
        narrow?: boolean;
      }
    | { type: "area"; value: string; required?: string; maxLength?: number }
    | {
        type: "select";
        value: string;
        options: readonly SelectOption[];
        narrow?: boolean;
      }
    | { type: "switch"; value: boolean }
  );

export type SettingsValues = Record<string, string | boolean>;

/** What is wrong, by the name of the field. */
export type SettingsErrors = Record<string, string>;

export type SettingsGroup = {
  id: string;
  title: string;
  description?: ReactNode;
  fields: readonly SettingsField[];
};

export type SettingsDanger = {
  title: string;
  /** What it does, said before anyone presses it. */
  description: ReactNode;
  /** The words on the button. */
  label: string;
  /** The question that comes first. */
  confirm: {
    title: string;
    description: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    errorText?: ReactNode;
  };
  /** Does it. Return a promise and the question stays open until that is done. */
  onConfirm: () => unknown;
};

const english = {
  save: "Save",
  saving: "Saving",
  undo: "Undo",
  unsaved: "Not saved yet",
  saved: "Saved",
  unchanged: "Nothing has changed",
  failed: "That didn’t save. It’s all still here, so press Save again.",
  wrongEmail: "That email isn’t finished. It needs an @ and an ending.",
};

export type SettingsTexts = typeof english;

export interface SettingsFormProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. The groups are one below it. */
  headingLevel?: 1 | 2;
  /** Each is saved by itself, with its own button. */
  groups: readonly SettingsGroup[];
  /** Saves one group. Return a promise and its button waits. Return what is wrong by field name, and throw when it couldn't be saved. */
  onSave: (
    group: string,
    values: SettingsValues,
  ) => void | SettingsErrors | Promise<void | SettingsErrors>;
  /** The address the forms post to, so they also work without scripts. The field `group` says which one it is. */
  action?: string;
  /** Where scripts are off and there is no `action`: what to do instead. */
  noScript?: ReactNode;
  /** What can't be taken back, at the end and apart from the rest. */
  danger?: { title: string; items: readonly SettingsDanger[] };
  /** Where the title of a group goes on a wide screen. */
  layout?: "beside" | "above";
  /** The browser asks before a page with something unsaved is closed. */
  warnOnLeave?: boolean;
  /** Told when there is something unsaved, and when there isn't any more. Pass a function that stays the same. */
  onUnsavedChange?: (isUnsaved: boolean) => void;
  /** Any of the words, to change or translate them. */
  texts?: Partial<SettingsTexts>;
}

const subscribeToNothing = () => () => {};

export function SettingsForm({
  title,
  headingLevel = 1,
  groups,
  onSave,
  action,
  noScript,
  danger,
  layout = "beside",
  warnOnLeave = true,
  onUnsavedChange,
  texts,
  className,
  ...props
}: SettingsFormProps) {
  const Heading = `h${headingLevel}` as const;
  const GroupHeading = `h${headingLevel + 1}` as "h2" | "h3";
  const ItemHeading = `h${headingLevel + 2}` as "h3" | "h4";
  const words = { ...english, ...texts };
  const id = useId();
  const [unsaved, setUnsaved] = useState<readonly string[]>([]);
  const isUnsaved = unsaved.length > 0;
  useEffect(() => onUnsavedChange?.(isUnsaved), [onUnsavedChange, isUnsaved]);
  const dangerTitle = useRef<HTMLHeadingElement>(null);
  const row = cn(
    "grid gap-4 border-t border-border py-8 md:py-10",
    layout === "beside" && "lg:grid-cols-[4fr_8fr] lg:gap-8",
  );
  const groupTitle =
    "text-xl leading-7 font-semibold text-balance wrap-anywhere";

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 py-8 text-foreground md:px-8 md:py-10",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto w-full",
          layout === "beside" ? "max-w-5xl" : "max-w-2xl",
        )}
      >
        <Heading className="mb-6 text-2xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:mb-8 md:text-3xl">
          {title}
        </Heading>
        {!action && noScript && (
          <noscript>
            <p className="mb-6">{noScript}</p>
          </noscript>
        )}
        {groups.map((group) => (
          <div key={group.id} className={row}>
            <div className="min-w-0">
              <GroupHeading id={`${id}-${group.id}`} className={groupTitle}>
                {group.title}
              </GroupHeading>
              {group.description && (
                <p className="mt-1 text-pretty wrap-anywhere text-muted-foreground">
                  {group.description}
                </p>
              )}
            </div>
            <GroupForm
              group={group}
              labelledBy={`${id}-${group.id}`}
              onSave={onSave}
              action={action}
              warnOnLeave={warnOnLeave}
              onUnsaved={setUnsaved}
              words={words}
            />
          </div>
        ))}
        {danger && danger.items.length > 0 && (
          <div className={row}>
            <GroupHeading
              ref={dangerTitle}
              tabIndex={-1}
              className={cn(groupTitle, "outline-hidden")}
            >
              {danger.title}
            </GroupHeading>
            <ul className="min-w-0 divide-y divide-border rounded-2xl border border-destructive/50 px-4 md:px-6">
              {danger.items.map((item) => (
                <li
                  key={item.title}
                  className="flex flex-col items-start gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                >
                  <div className="min-w-0">
                    <ItemHeading className="font-semibold wrap-anywhere">
                      {item.title}
                    </ItemHeading>
                    <p className="mt-1 text-sm text-pretty wrap-anywhere text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <ConfirmDialog
                    {...item.confirm}
                    onConfirm={item.onConfirm}
                    finalFocus={dangerTitle}
                    trigger={
                      <Button
                        variant="outline"
                        className="text-destructive max-sm:h-11"
                      >
                        {item.label}
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function GroupForm({
  group,
  labelledBy,
  onSave,
  action,
  warnOnLeave,
  onUnsaved,
  words,
}: {
  group: SettingsGroup;
  labelledBy: string;
  onUnsaved: Dispatch<SetStateAction<readonly string[]>>;
  words: SettingsTexts;
} & Pick<SettingsFormProps, "onSave" | "action" | "warnOnLeave">) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const saveButton = useRef<HTMLButtonElement>(null);
  const isBusy = useRef(false);
  /** Only what differs from what is saved, or did. */
  const [edits, setEdits] = useState<SettingsValues>({});
  /** What went through here. It counts until the parent passes something new. */
  const [kept, setKept] = useState<
    Record<string, { value: string | boolean; over: string | boolean }>
  >({});
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "failed" | "unchanged"
  >("idle");
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // Gone for good, or it would count again when the old value comes back.
  const old = group.fields.find(
    ({ name, value }) => kept[name] && kept[name].over !== value,
  );
  if (old) setKept(without(kept, old.name));

  const getSaved = ({ name, value }: SettingsField) =>
    kept[name]?.over === value ? kept[name].value : value;
  const getValue = (field: SettingsField) =>
    edits[field.name] ?? getSaved(field);
  const isChanged = group.fields.some(
    (field) => getValue(field) !== getSaved(field),
  );
  const isSaving = status === "saving";

  // What was typed before the scripts came is in the fields, but not here.
  const readFields = useEffectEvent(() => {
    if (!form.current) return;
    const early = new FormData(form.current);
    const typed = group.fields.flatMap((field) => {
      const value = early.get(field.name);
      if (field.type === "switch" || typeof value !== "string") return [];
      return value === field.value ? [] : [[field.name, value] as const];
    });
    if (typed.length > 0) setEdits(Object.fromEntries(typed));
  });
  useLayoutEffect(() => readFields(), []);

  useEffect(() => {
    if (!warnOnLeave || !isChanged) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [warnOnLeave, isChanged]);

  useEffect(() => {
    if (!isChanged) return;
    onUnsaved((all) => [...all, group.id]);
    return () => onUnsaved((all) => all.filter((each) => each !== group.id));
  }, [onUnsaved, isChanged, group.id]);

  function change(name: string, value: string | boolean) {
    setEdits((before) => ({ ...before, [name]: value }));
    setErrors((before) => without(before, name));
    setStatus((before) => (before === "saving" ? before : "idle"));
  }

  function undo() {
    setEdits({});
    setErrors({});
    setStatus("idle");
    // This button is about to go.
    saveButton.current?.focus();
  }

  function showErrors(found: SettingsErrors) {
    flushSync(() => {
      setErrors(found);
      setStatus("idle");
    });
    const first = group.fields.find(({ name }) => found[name]);
    if (first) document.getElementById(`${id}-${first.name}`)?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isBusy.current) return;
    if (!isChanged) return setStatus("unchanged");

    const found: SettingsErrors = {};
    const sent: SettingsValues = {};
    for (const field of group.fields) {
      const value = getValue(field);
      sent[field.name] = typeof value === "string" ? value.trim() : value;
      const problem = getProblem(field, sent[field.name], words);
      if (problem) found[field.name] = problem;
    }
    if (Object.keys(found).length > 0) return showErrors(found);

    isBusy.current = true;
    setErrors({});
    setStatus("saving");
    try {
      const wrong = await onSave(group.id, sent);
      if (wrong && Object.keys(wrong).length > 0) return showErrors(wrong);
      setKept(
        Object.fromEntries(
          group.fields.map(({ name, value }) => [
            name,
            { value: sent[name], over: value },
          ]),
        ),
      );
      // What was changed while it was being saved stays, and isn't saved yet.
      setEdits((now) =>
        Object.fromEntries(
          Object.entries(now).filter(([name, value]) =>
            typeof value === "string"
              ? value.trim() !== sent[name]
              : value !== sent[name],
          ),
        ),
      );
      setStatus("saved");
    } catch {
      setStatus("failed");
    } finally {
      isBusy.current = false;
    }
  }

  const line = isSaving
    ? ""
    : status === "failed"
      ? words.failed
      : isChanged
        ? words.unsaved
        : status === "saved"
          ? words.saved
          : status === "unchanged"
            ? words.unchanged
            : "";

  return (
    <form
      ref={form}
      aria-labelledby={labelledBy}
      // Never get, which would put what was typed in the address.
      method="post"
      action={action}
      // Without the scripts, the browser checks the fields.
      noValidate={ready}
      onSubmit={submit}
      className="min-w-0 rounded-2xl border border-border bg-card text-card-foreground"
    >
      <input type="hidden" name="group" value={group.id} />
      <div className="grid gap-x-4 gap-y-5 p-4 sm:grid-cols-2 md:p-6">
        {group.fields.map((field) => (
          <div
            key={field.name}
            className={cn(
              "min-w-0 wrap-anywhere",
              !("narrow" in field && field.narrow) && "sm:col-span-2",
            )}
          >
            <Field
              field={field}
              id={`${id}-${field.name}`}
              value={getValue(field)}
              error={errors[field.name]}
              onChange={(value) => change(field.name, value)}
            />
          </div>
        ))}
      </div>
      <div className="flex min-h-17 flex-wrap items-center justify-end gap-x-2 gap-y-3 border-t border-border px-4 py-3 md:px-6">
        <p
          role="status"
          className={cn(
            "me-auto flex min-w-0 items-center gap-1.5 text-sm text-pretty",
            status === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {line === words.saved && (
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              className="size-4 shrink-0 text-primary"
            >
              <path
                d="m3 8.5 3.5 3.5L13 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                className="transition-[stroke-dashoffset] duration-300 ease-(--ease) motion-reduce:transition-none starting:[stroke-dashoffset:1]"
              />
            </svg>
          )}
          {line}
        </p>
        {isChanged && !isSaving && (
          <Button variant="ghost" onClick={undo} className="max-sm:h-11">
            {words.undo}
          </Button>
        )}
        <Button
          ref={saveButton}
          type="submit"
          // Never disabled, so it keeps the focus after saving.
          variant={!ready || isChanged || isSaving ? "primary" : "outline"}
          loading={isSaving}
          loadingLabel={words.saving}
          disabled={!ready && !action}
          className="max-sm:h-11"
        >
          {words.save}
        </Button>
      </div>
    </form>
  );
}

function Field({
  field,
  id,
  value,
  error,
  onChange,
}: {
  field: SettingsField;
  id: string;
  value: string | boolean;
  error?: string;
  onChange: (value: string | boolean) => void;
}) {
  const { name, label, hint } = field;

  if (field.type === "switch") {
    return (
      <div>
        <div className="flex items-start justify-between gap-6">
          <label htmlFor={id} className="min-w-0 grow cursor-pointer">
            <span className="block font-medium wrap-anywhere">{label}</span>
            {hint && (
              <span className="mt-0.5 block text-sm text-pretty wrap-anywhere text-muted-foreground">
                {hint}
              </span>
            )}
          </label>
          <Switch
            id={id}
            name={name}
            checked={value === true}
            onCheckedChange={onChange}
            aria-describedby={error && `${id}-error`}
          />
        </div>
        {error && (
          <p id={`${id}-error`} className="mt-1 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  }

  const shared = { id, name, label, hint, error, value: String(value) };

  if (field.type === "select") {
    return (
      <Select
        {...shared}
        options={field.options}
        onValueChange={(next) => onChange(next ?? "")}
      />
    );
  }
  if (field.type === "area") {
    return (
      <TextArea
        {...shared}
        required={Boolean(field.required)}
        requiredMark={false}
        maxLength={field.maxLength}
        showCount={field.maxLength !== undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  return (
    <TextField
      {...shared}
      type={field.type ?? "text"}
      required={Boolean(field.required)}
      requiredMark={false}
      autoComplete={field.autoComplete}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function getProblem(
  field: SettingsField,
  value: string | boolean,
  words: SettingsTexts,
) {
  if (typeof value !== "string") return;
  if (!value) return "required" in field ? field.required : undefined;
  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return words.wrongEmail;
  }
}

function without<Value>(all: Record<string, Value>, name: string) {
  return Object.fromEntries(
    Object.entries(all).filter(([each]) => each !== name),
  );
}
