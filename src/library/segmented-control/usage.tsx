"use client";

import { useState } from "react";
import { SegmentedControl } from "./segmented-control";

export function PlanPrice() {
  const [period, setPeriod] = useState<string | null>("monthly");

  return (
    <>
      <SegmentedControl
        label="Billing period"
        name="period"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly" },
        ]}
      />
      <p>{period === "yearly" ? "$90 a year" : "$9 a month"}</p>
    </>
  );
}
