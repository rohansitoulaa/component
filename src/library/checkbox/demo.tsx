"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Checkbox } from "./checkbox";

const tasks = ["Passport and tickets", "Phone charger", "Water the plants"];

export default function Demo(props: DemoProps<typeof meta>) {
  const [done, setDone] = useState(["Passport and tickets"]);
  const all = done.length === tasks.length;

  return (
    <div className="flex flex-col gap-3 pointer-coarse:gap-0">
      <Checkbox
        label="Packing for Pokhara"
        checked={all}
        indeterminate={done.length > 0 && !all}
        onChange={() => setDone(all ? [] : tasks)}
        className="font-medium"
      />
      {tasks.map((task) => (
        <Checkbox
          key={task}
          {...props}
          label={task}
          checked={done.includes(task)}
          onChange={(event) =>
            setDone(
              event.target.checked
                ? [...done, task]
                : done.filter((name) => name !== task),
            )
          }
          className="pl-8"
        />
      ))}
    </div>
  );
}
