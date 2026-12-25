"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import type { DemoProps } from "@/registry/define";
import { Alert } from "./alert";
import type meta from "./meta";

const messages = {
  info: {
    title: "The café closes at three today",
    text: "Karin's daughter is getting married. Back at eight tomorrow.",
    action: "See the hours",
  },
  success: {
    title: "Your seats are on the 21:15 boat",
    text: "Row F, by the window. The tickets are in your email.",
    action: "Show tickets",
  },
  warning: {
    title: "The last bus leaves before the film ends",
    text: "It goes at 22:40. The film runs until 23:05.",
    action: "Find a taxi",
  },
  danger: {
    title: "The 18:40 boat isn't going",
    text: "The wind is too strong. Your ticket is good for the 21:15.",
    action: "Move my seats",
  },
};

export default function Demo({ tone, closable }: DemoProps<typeof meta>) {
  const [closed, setClosed] = useState(0);
  const message = messages[tone];

  return (
    <div className="flex min-h-36 w-full max-w-xl items-center">
      <Alert
        // A new one, once the last has been closed and the settings change.
        key={`${tone}-${closable}-${closed}`}
        tone={tone}
        title={message.title}
        closable={closable}
        onClose={() => setTimeout(() => setClosed((count) => count + 1), 1500)}
        action={
          <Button size="sm" variant="outline" className="h-9">
            {message.action}
          </Button>
        }
      >
        {message.text}
      </Alert>
    </div>
  );
}
