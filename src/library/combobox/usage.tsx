"use client";

import { Combobox, type ComboboxOption } from "./combobox";

async function findCustomers(query: string, signal: AbortSignal) {
  const answer = await fetch(
    `/api/customers?search=${encodeURIComponent(query)}`,
    { signal },
  );
  if (!answer.ok) throw new Error("The customers didn’t load.");
  return (await answer.json()) as ComboboxOption[];
}

export function CustomerField() {
  return (
    <Combobox
      name="customer"
      label="Customer"
      loadOptions={findCustomers}
      required
    />
  );
}
