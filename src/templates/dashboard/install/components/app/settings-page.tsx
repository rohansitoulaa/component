"use client";

import { useState } from "react";
import {
  SettingsForm,
  type SettingsField,
  type SettingsGroup,
} from "@/library/settings-form/settings-form";
import type { Result, Settings } from "../../lib/data/types";
import { countFigures } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { PageProblem } from "./page-problem";
import { useLeaveGuard } from "./use-leave-guard";

const nothing: Settings = {
  you: { name: "", phone: "", email: "" },
  night: { broken: false, questions: false, from: "05:00" },
};

export function SettingsPage({ result }: { result?: Result<Settings> }) {
  if (result && !result.ok)
    return (
      <PageProblem title="Settings" problem={result.problem} what="settings" />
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
      title: "You",
      fields: [
        {
          name: "name",
          label: "Name",
          value: you.name,
          required: "They need something to call you.",
          autoComplete: "name",
          narrow: true,
        },
        {
          name: "phone",
          label: "Phone",
          type: "tel",
          value: you.phone,
          autoComplete: "tel",
          narrow: true,
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          value: you.email,
          required: "Without it you can’t sign in.",
          autoComplete: "email",
        },
      ],
    },
    {
      id: "night",
      title: "While you’re asleep",
      fields: [
        {
          name: "broken",
          label: "Ring me when something breaks",
          type: "switch",
          value: night.broken,
        },
        {
          name: "questions",
          label: "Ring me when there’s a question",
          type: "switch",
          value: night.questions,
        },
        {
          name: "from",
          label: "Only after",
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
      label: "Name",
      value: place.name,
      required: "It needs a name.",
      narrow: true,
    },
    {
      name: "nightEndsAt",
      label: "The night ends at",
      type: "select",
      value: place.nightEndsAt,
      options: getTimes(
        ["04:00", "05:00", "06:00", "07:00", "08:00", "09:00"],
        place.nightEndsAt,
      ),
      narrow: true,
    },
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
  const { actions, go } = useApp();
  const [isUnsaved, setIsUnsaved] = useState(false);
  const guard = useLeaveGuard(isUnsaved, go);
  const thrownAway = settings.place?.thrownAway ?? 0;
  const notes = countFigures(thrownAway, "note");
  return (
    <>
      <PageHeader />
      {/* The form with the heading in it can't be used yet. */}
      {isWaiting && <h1 className="sr-only">Settings</h1>}
      <SettingsForm
        title="Settings"
        inert={isWaiting}
        aria-busy={isWaiting || undefined}
        groups={getGroups(settings)}
        // The question before leaving is asked here, for links and Back too.
        warnOnLeave={false}
        onUnsavedChange={setIsUnsaved}
        onSave={async (group, values) => {
          const result = await actions.saveSettings(group, values);
          if (result.ok) return;
          if (result.fields) return result.fields;
          if (result.problem !== "failed") sayProblem(result, "Not saved.");
          throw new Error(result.problem);
        }}
        danger={{
          title: "No way back",
          items:
            thrownAway === 0
              ? []
              : [
                  {
                    title: "Delete what was thrown away",
                    description: `${notes}. Until then anybody can bring them back.`,
                    label: "Delete",
                    confirm: {
                      title: `Delete ${notes} for good?`,
                      description: "Nobody can bring them back.",
                      confirmLabel: `Delete ${notes}`,
                      cancelLabel: "Keep them",
                      errorText:
                        "That didn’t get through. Nothing was deleted.",
                    },
                    onConfirm: async () => {
                      const result = await actions.deleteThrownAway(thrownAway);
                      if (result.ok) return;
                      if (result.problem === "read-only")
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
