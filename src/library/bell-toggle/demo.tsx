"use client";

import { useState } from "react";
import { BellToggle } from "./bell-toggle";

export default function Demo() {
  const [unread, setUnread] = useState(2);
  return (
    <div className="flex flex-col items-center gap-4">
      <BellToggle
        offLabel="Tell me when it's back"
        onLabel="You're on the list"
      />
      <div className="flex flex-wrap items-center justify-center gap-3">
        <BellToggle
          defaultPressed
          offLabel="Notify me"
          onLabel="Messages"
          count={unread}
        />
        <button
          type="button"
          onClick={() => setUnread(unread + 1)}
          className="cursor-pointer rounded-lg px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          Send one
        </button>
      </div>
    </div>
  );
}
