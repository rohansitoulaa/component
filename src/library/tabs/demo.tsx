"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Tabs } from "./tabs";

function Facts({ facts }: { facts: [string, string][] }) {
  return (
    <dl className="grid gap-y-3">
      {facts.map(([name, text]) => (
        <div key={name} className="grid gap-x-6 sm:grid-cols-[9rem_1fr]">
          <dt className="text-muted-foreground">{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <div className="w-full max-w-lg min-w-0">
      <p className="mb-3 text-xl font-semibold">Biscuit, whippet, 9</p>
      <Tabs
        {...props}
        label="Biscuit's file"
        tabs={[
          {
            value: "visits",
            label: "Visits",
            content: (
              <Facts
                facts={[
                  ["12 March", "Limping after the beach. Thorn out, left paw."],
                  ["4 January", "Yearly check. Heart and teeth fine."],
                  ["19 October", "Ate a sock. It came back by itself."],
                ]}
              />
            ),
          },
          {
            value: "medicines",
            label: "Medicines",
            content: (
              <Facts
                facts={[
                  ["Meloxicam", "Half a tablet with breakfast, until 20 March"],
                  ["Worming", "Every three months, next on 4 April"],
                ]}
              />
            ),
          },
          {
            value: "weight",
            label: "Weight",
            content: (
              <Facts
                facts={[
                  ["March", "13.4 kg"],
                  ["January", "13.9 kg, after the holidays"],
                  ["October", "13.2 kg"],
                ]}
              />
            ),
          },
          {
            value: "vaccinations",
            label: "Vaccinations",
            content: (
              <Facts
                facts={[
                  ["Rabies", "Good until August 2028"],
                  ["Kennel cough", "Due before the next boarding stay"],
                ]}
              />
            ),
          },
          {
            value: "owner",
            label: "Owner",
            content: (
              <Facts
                facts={[
                  ["Name", "Marit Solheim"],
                  ["Best time", "After four, when school is out"],
                ]}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
