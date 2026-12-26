"use client";

import { unstable_rethrow } from "next/navigation";
import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { Button } from "@/library/button/button";
import { ChoiceChips } from "@/library/choice-chips/choice-chips";
import { Select } from "@/library/select/select";
import { Skeleton } from "@/library/skeleton/skeleton";
import { Switch } from "@/library/switch/switch";
import { TextArea } from "@/library/text-area/text-area";
import { app } from "../../lib/app";
import type { NoteFormState } from "../../lib/changes";
import type { PersonRef, Problem, Result } from "../../lib/data/types";
import { texts } from "../../lib/texts";
import { maxWords } from "../../lib/words";
import { getChoices } from "./choices";
import { useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { PageProblem } from "./page-problem";
import { useLeaveGuard } from "./use-leave-guard";

const { new: words, pages } = texts;
const title = pages.new;

export function NewNotePage({
  result,
  forWhom,
}: {
  result?: Result<PersonRef[]>;
  /** Filled in already, from the page of somebody. */
  forWhom?: string;
}) {
  if (result && !result.ok)
    return <PageProblem title={title} problem={result.problem} />;
  return (
    <>
      <PageHeader title={title} />
      {result ? (
        <NoteForm people={result.data} forWhom={forWhom} />
      ) : (
        <div className="grid max-w-[46.5rem] gap-6 px-4 md:px-8">
          <Skeleton shape="block" className="h-40" label={texts.loading} />
          <Skeleton shape="block" className="h-11" />
        </div>
      )}
    </>
  );
}

const reasons: Partial<Record<Problem, string>> = words.problems;

function NoteForm({
  people,
  forWhom,
}: {
  people: PersonRef[];
  forWhom?: string;
}) {
  const { me, actions, go, whenOnline, onSignedOut } = useApp();
  // Before the scripts have loaded, the browser sends the form and the page
  // comes back with this.
  const [fromServer, send] = useActionState(actions.sendNote, {});
  const [answer, setAnswer] = useState<NoteFormState>();
  const state = answer ?? fromServer;
  const sent = useRef({ what: "", key: "" });
  const [isSending, startSending] = useTransition();
  // The field keeps the words itself. What somebody typed before the scripts
  // had loaded would be gone if this did.
  const field = useRef<HTMLTextAreaElement>(null);
  const [hasWords, setHasWords] = useState(false);
  useEffect(() => {
    // The page can't know it before.
    setHasWords(field.current?.value.trim() !== "");
  }, []);
  const { problem, fields } = state;
  const id = useId();
  /** Until there is a connection. Whoever leaves meanwhile takes it back. */
  const waiting = useRef<AbortController>(null);
  const guard = useLeaveGuard(hasWords, go, () => waiting.current?.abort());
  useEffect(() => () => waiting.current?.abort(), []);
  const known = people.some((person) => person.id === forWhom);
  const chosen = state.values ? state.values.for : known ? forWhom : undefined;

  return (
    <form
      action={send}
      onSubmit={(event) => {
        // Sent by hand, because the browser would empty the fields after it,
        // also when nothing got through.
        event.preventDefault();
        if (isSending) return;
        const form = new FormData(event.currentTarget);
        // No answer can also mean that it did arrive. The same note sent again
        // has the same key, so it isn't written twice.
        const what = JSON.stringify([...form]);
        if (sent.current.what !== what) sent.current = { what, key: makeKey() };
        form.set("key", sent.current.key);
        startSending(async () => {
          let next: NoteFormState;
          waiting.current = new AbortController();
          if (!(await whenOnline(waiting.current.signal))) return;
          try {
            next = await actions.sendNote({}, form);
          } catch (error) {
            // The way to the new note goes through here, and isn't a problem.
            unstable_rethrow(error);
            next = { problem: "unsure" };
          }
          if (next.problem === "signed-out") onSignedOut();
          startSending(() => setAnswer(next));
        });
      }}
      className="grid max-w-[46.5rem] gap-7 px-4 pb-10 md:px-8 md:pb-16"
    >
      <TextArea
        label={words.words}
        error={fields?.words}
        name="words"
        autoFocus
        required
        requiredMark={false}
        maxLength={maxWords}
        minRows={4}
        ref={field}
        defaultValue={fromServer.values?.words}
        onChange={(event) => setHasWords(event.target.value.trim() !== "")}
      />
      {app.kinds.length > 0 && (
        <ChoiceChips
          label={words.kind}
          name="kind"
          required
          requiredMark={false}
          defaultValue={state.values?.kind ? [state.values.kind] : []}
          options={app.kinds.map(({ id, choice }) => ({
            value: id,
            label: choice,
          }))}
          error={fields?.kind}
        />
      )}
      {app.who.for && people.length > 0 && (
        <div className="max-w-xs">
          <Select
            label={app.who.for.label}
            name="for"
            defaultValue={chosen ?? "all"}
            options={getChoices(people, me.id)}
          />
        </div>
      )}
      <div className="flex min-h-11 items-center gap-3">
        <Switch
          name="urgent"
          defaultChecked={state.values?.urgent}
          aria-labelledby={id}
        />
        <label id={id} className="font-medium">
          {words.urgent}
        </label>
      </div>
      <div>
        <Button
          type="submit"
          loading={isSending}
          className="max-sm:w-full max-md:h-11"
        >
          {words.send}
        </Button>
        <p
          role="alert"
          className="mt-3 min-h-6 text-pretty text-destructive empty:invisible"
        >
          {problem &&
            !isSending &&
            problem !== "invalid" &&
            (reasons[problem] ?? words.problems.failed)}
        </p>
      </div>
      {guard}
    </form>
  );
}

/** `crypto.randomUUID` isn't there on a phone that opens your computer's address. */
const makeKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
