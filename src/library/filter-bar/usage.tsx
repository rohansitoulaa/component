"use client";

import { usePathname, useRouter } from "next/navigation";
import { FilterBar } from "./filter-bar";

export function OrderFilters({
  query,
  counts,
  total,
}: {
  /** From the address, checked on the server. */
  query: { q: string; state: string; from: string };
  counts: { state: Record<string, number>; from: Record<string, number> };
  total: number;
}) {
  const router = useRouter();
  const path = usePathname();

  return (
    <FilterBar
      action={path}
      clearHref={path}
      search={{ name: "q", label: "Search orders", value: query.q }}
      filters={[
        {
          name: "state",
          label: "State",
          anyLabel: "Any state",
          value: query.state,
          options: [
            { value: "new", label: "New", count: counts.state.new },
            { value: "packed", label: "Packed", count: counts.state.packed },
            { value: "sent", label: "Sent", count: counts.state.sent },
          ],
        },
        {
          name: "from",
          label: "From",
          anyLabel: "Anywhere",
          value: query.from,
          options: [
            { value: "shop", label: "The shop", count: counts.from.shop },
            { value: "phone", label: "The phone", count: counts.from.phone },
          ],
        },
      ]}
      onChange={(values, { isTyping }) => {
        const kept = Object.entries(values).filter(([, value]) => value);
        const address = `${path}?${new URLSearchParams(kept)}`;
        if (isTyping) router.replace(address, { scroll: false });
        else router.push(address, { scroll: false });
      }}
      resultLabel={`${total} orders`}
    />
  );
}
