"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DemoFonts } from "@/gallery/demo-fonts";
import type { TemplatePreviewProps } from "@/registry/define-template";
import { text } from "./demos/leftnote-fonts";
import type { Actions } from "./install/components/app/app-context";
import { AppFrame } from "./install/components/app/app-frame";
import { NewNotePage } from "./install/components/app/note-form";
import { NotePage } from "./install/components/app/note-page";
import { NotesPage } from "./install/components/app/notes-page";
import { PageProblem } from "./install/components/app/page-problem";
import { TodayPage } from "./install/components/app/today-page";
import { createChanges, readNoteForm } from "./install/lib/changes";
import { createExample, toApi, type Example } from "./install/lib/data/example";
import type { Result } from "./install/lib/data/types";
import { readQuery } from "./install/lib/query";

const failed: Result<never> = { ok: false, problem: "failed" };

/** Each address is a page of its own, and what was done on one has to be there
    on the next. The server draws for everybody, so it starts over. */
let kept: Example | undefined;
const getExample = () =>
  typeof window === "undefined" ? createExample() : (kept ??= createExample());

/** The pages in Magpie, at the paths in meta.ts, with the example behind them
    in the browser. The checks are the ones that the installed app has. */
export default function Preview({
  path,
  base,
  search,
  state = "ready",
  navigate,
}: TemplatePreviewProps) {
  const [example] = useState(getExample);
  /** Goes up with each change, so the page is drawn from what is there now. */
  const [, setVersion] = useState(0);
  const settings = useRef({ navigate, state });
  useEffect(() => {
    settings.current = { navigate, state };
  }, [navigate, state]);

  const actions = useMemo((): Actions => {
    const changes = createChanges(toApi(example));
    async function run<T>(change: () => Promise<Result<T>>) {
      await wait(settings.current.state);
      if (settings.current.state === "save-fails") return failed;
      const result = await change();
      setVersion((version) => version + 1);
      return result;
    }
    return {
      markRead: (ids) => run(() => changes.markRead(ids)),
      addAnswer: (id, text) => run(() => changes.addAnswer(id, text)),
      change: (id, change) => run(() => changes.change(id, change)),
      throwAway: (ids) => run(() => changes.throwAway(ids)),
      bringBack: (ids) => run(() => changes.bringBack(ids)),
      async sendNote(_, form) {
        const values = readNoteForm(form);
        const result = await run(() => changes.addNote(values));
        if (!result.ok)
          return { problem: result.problem, fields: result.fields, values };
        const { navigate } = settings.current;
        navigate(`${base}/notes/${result.data.id}`, { replace: true });
        return {};
      },
    };
  }, [example, base]);

  const me = example.getMe();
  if (!me.ok) throw new Error("The example knows who is there.");

  return (
    <>
      <DemoFonts text={text} />
      <AppFrame
        me={me.data}
        counts={example.getCounts()}
        actions={actions}
        canThrowAway
        base={base}
        go={navigate}
        refresh={() => navigate("?state=ready", { replace: true })}
      >
        <Page example={example} path={path} search={search} state={state} />
      </AppFrame>
    </>
  );
}

const wait = (state: string) =>
  new Promise((done) => setTimeout(done, state === "slow" ? 9000 : 400));

function Page({
  example,
  path,
  search,
  state,
}: {
  example: Example;
  path: string;
  search: string;
  state: string;
}) {
  const asked = Object.fromEntries(new URLSearchParams(search));
  /** What the page shows of an answer in this state. */
  const show = <T,>(result: Result<T>) =>
    state === "loading" ? undefined : state === "failed" ? failed : result;

  if (path === "/" || path === "/today")
    return <TodayPage result={show(example.getToday())} />;
  if (path === "/notes")
    return <List example={example} asked={asked} state={state} show={show} />;
  if (path === "/notes/new")
    return (
      <NewNotePage result={show(example.getPeople())} forWhom={asked.to} />
    );
  const [, id] = /^\/notes\/([\w-]+)$/.exec(path) ?? [];
  if (id) return <NotePage result={show(example.getNote(id))} />;
  return <PageProblem title="Page not found" problem="not-found" />;
}

/** Another filter takes a moment, as it does with a server. */
function List({
  example,
  asked,
  state,
  show,
}: {
  example: Example;
  asked: Record<string, string>;
  state: string;
  show: <T>(result: Result<T>) => Result<T> | undefined;
}) {
  const wanted = JSON.stringify(readQuery(asked));
  const [shown, setShown] = useState(wanted);
  useEffect(() => {
    if (shown === wanted) return;
    let isCurrent = true;
    wait(state).then(() => isCurrent && setShown(wanted));
    return () => {
      isCurrent = false;
    };
  }, [shown, wanted, state]);
  return (
    <NotesPage
      result={show(example.getNotes(JSON.parse(shown)))}
      isLate={shown !== wanted}
    />
  );
}
