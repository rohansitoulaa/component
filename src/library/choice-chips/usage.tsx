"use client";

import { ChoiceChips } from "./choice-chips";

export function QuoteForm({ onSend }: { onSend: (jobs: string[]) => void }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        onSend(data.getAll("jobs").map(String));
      }}
    >
      <ChoiceChips
        label="What needs cleaning?"
        hint="Choose up to two."
        name="jobs"
        multiple
        max={2}
        required
        options={[
          { value: "windows", label: "Windows" },
          { value: "carpets", label: "Carpets" },
          { value: "oven", label: "Oven" },
        ]}
      />
      <button type="submit">Get a quote</button>
    </form>
  );
}
