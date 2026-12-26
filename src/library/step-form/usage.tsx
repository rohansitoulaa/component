"use client";

import { StepForm, type FormStep } from "./step-form";
import { TextField } from "@/library/text-field/text-field";

/** What the server kept from last time. */
type Draft = {
  step?: string;
  answers: Record<string, string>;
  /** One that was sent, and nobody heard how it went. */
  unsettledId?: string;
};

export function NewCustomer({ draft }: { draft: Draft }) {
  const { answers: before } = draft;

  const steps: FormStep[] = [
    {
      id: "who",
      name: "Who",
      heading: "Who is it?",
      content: (errors) => (
        <>
          <TextField
            label="Name"
            name="name"
            defaultValue={before.name}
            required
            error={errors.name}
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            defaultValue={before.email}
            error={errors.email}
          />
        </>
      ),
      summary: (answers) => [
        { label: "Name", value: String(answers.get("name")) },
        { label: "Email", value: String(answers.get("email")) },
      ],
    },
    {
      id: "where",
      name: "Where",
      heading: "Where do they live?",
      content: (errors) => (
        <TextField
          label="Address"
          name="address"
          defaultValue={before.address}
          required
          error={errors.address}
        />
      ),
      summary: (answers) => [
        { label: "Address", value: String(answers.get("address")) },
      ],
    },
  ];

  return (
    <StepForm
      title="A new customer"
      steps={steps}
      defaultStep={draft.step}
      onKeep={async (answers, { step, signal }) => {
        const response = await fetch(`/api/customers/draft?step=${step}`, {
          method: "PUT",
          body: answers,
          signal,
        });
        if (!response.ok) throw new Error("Not kept");
      }}
      unsettledId={draft.unsettledId}
      // The server keeps the id with the draft before it does anything else.
      // So a second try after a reload can't add the customer twice.
      onSend={async (answers, { id }) => {
        const response = await fetch(`/api/customers/${id}`, {
          method: "PUT",
          body: answers,
        });
        // The server looked at it and said no: { errors: { email: "…" } }
        if (response.status === 422) return response.json();
        if (!response.ok) throw new Error("No answer");
      }}
      onCheck={async (id) => {
        const response = await fetch(`/api/customers/${id}`);
        if (response.status === 404) return "failed";
        if (!response.ok) throw new Error("No answer");
        return "sent";
      }}
      submitLabel="Add the customer"
      done={<h2 className="text-2xl font-semibold">Added.</h2>}
      action="/api/customers"
    />
  );
}
