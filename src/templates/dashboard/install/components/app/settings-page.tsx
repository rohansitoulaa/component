"use client";

import { useRef, useState } from "react";
import {
  SettingsForm,
  type SettingsField,
  type SettingsGroup,
} from "@/library/settings-form/settings-form";
import type { Result, Settings } from "../../lib/data/types";
import { texts } from "../../lib/texts";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { PageProblem } from "./page-problem";
import { useLeaveGuard } from "./use-leave-guard";

const words = texts.settings;
const { settings: title } = texts.pages;

const nothing: Settings = {
  you: { name: "", phone: "", email: "" },
  night: { broken: false, questions: false, from: "05:00" },
};

export function SettingsPage({ result }: { result?: Result<Settings> }) {
  if (result && !result.ok)
    return (
      <PageProblem title={title} problem={result.problem} what="settings" />
    );
  // The fields are there at once and get their values when they are known.
  return result ? (
    <Form key="ready" settings={result.data} />
  ) : (
    <Form key="waiting" settings={nothing} isWaiting />
  );
}

/** The usual ones, and the one that is chosen now if it isn't among them. */
const getTimes = (usual: string[], now: string) =>
  [...new Set([...usual, now])]
    .sort()
    .map((time) => ({ value: time, label: time }));

function getGroups({ you, night, place }: Settings): SettingsGroup[] {
  const groups: SettingsGroup[] = [
    {
      id: "you",
      title: words.you,
      fields: [
        {
          name: "name",
          label: words.name,
          value: you.name,
          required: texts.checks.yourName,
          autoComplete: "name",
          narrow: true,
        },
        {
          name: "phone",
          label: words.phone,
          type: "tel",
          value: you.phone,
          autoComplete: "tel",
          narrow: true,
        },
        {
          name: "email",
          label: words.email,
          type: "email",
          value: you.email,
          required: words.noEmail,
          autoComplete: "email",
        },
      ],
    },
    {
      id: "night",
      title: words.night,
      fields: [
        {
          name: "broken",
          label: words.broken,
          type: "switch",
          value: night.broken,
        },
        {
          name: "questions",
          label: words.questions,
          type: "switch",
          value: night.questions,
        },
        {
          name: "from",
          label: words.from,
          type: "select",
          value: night.from,
          options: getTimes(["00:00", "04:00", "05:00", "06:00"], night.from),
          narrow: true,
        },
      ],
    },
  ];
  if (!place) return groups;
  const fields: SettingsField[] = [
    {
      name: "name",
      label: words.name,
      value: place.name,
      required: texts.checks.placeName,
      narrow: true,
    },
    ...(place.nightEndsAt
      ? [
          {
            name: "nightEndsAt",
            label: words.nightEndsAt,
            type: "select" as const,
            value: place.nightEndsAt,
            options: getTimes(
              ["04:00", "05:00", "06:00", "07:00", "08:00", "09:00"],
              place.nightEndsAt,
            ),
            narrow: true,
          },
        ]
      : []),
  ];
  return [...groups, { id: "place", title: place.name, fields }];
}

function Form({
  settings,
  isWaiting = false,
}: {
  settings: Settings;
  isWaiting?: boolean;
}) {
  const { actions, go, has, whenOnline } = useApp();
  const [isUnsaved, setIsUnsaved] = useState(false);
  /** Until there is a connection. Whoever leaves meanwhile takes it back. */
  const waiting = useRef<AbortController>(null);
  const guard = useLeaveGuard(isUnsaved, go, () => waiting.current?.abort());
  const thrownAway = (has.deleteThrownAway && settings.place?.thrownAway) || 0;
  return (
    <>
      <PageHeader />
      {/* The form with the heading in it can't be used yet. */}
      {isWaiting && <h1 className="sr-only">{title}</h1>}
      <SettingsForm
        title={title}
        inert={isWaiting}
        aria-busy={isWaiting || undefined}
        groups={getGroups(settings)}
        // The question before leaving is asked here, for links and Back too.
        warnOnLeave={false}
        onUnsavedChange={setIsUnsaved}
        onSave={async (group, values) => {
          waiting.current ??= new AbortController();
          if (!(await whenOnline(waiting.current.signal)))
            throw new Error("offline");
          const result = await actions.saveSettings(group, values);
          if (result.ok) return;
          if (result.fields) return result.fields;
          if (result.problem !== "failed") sayProblem(result, words.notSaved);
          throw new Error(result.problem);
        }}
        danger={{
          title: words.danger,
          items:
            thrownAway === 0
              ? []
              : [
                  {
                    title: words.delete,
                    description: words.getDeleteDetail(thrownAway),
                    label: words.deleteLabel,
                    confirm: {
                      title: words.getDeleteTitle(thrownAway),
                      description: words.deleteQuestion,
                      confirmLabel: words.getDeleteConfirm(thrownAway),
                      cancelLabel: words.keep,
                      errorText: words.notDeleted,
                    },
                    onConfirm: async () => {
                      const result = await actions.deleteThrownAway(thrownAway);
                      if (result.ok) return;
                      // The window says that it failed. These say more.
                      if (["read-only", "unsure"].includes(result.problem))
                        sayProblem(result, "");
                      throw new Error(result.problem);
                    },
                  },
                ],
        }}
        className={`max-w-[72rem] py-6 md:py-8 *:mx-0 ${isWaiting ? "opacity-60" : ""}`}
      />
      {guard}
    </>
  );
}
