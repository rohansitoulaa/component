"use client";

import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { Questions } from "./questions";

export default function Demo(props: DemoProps<typeof meta>) {
  return (
    <Questions
      {...props}
      className="w-full"
      title="Before you ring"
      items={[
        {
          question: "Could it be a pipe instead?",
          answer:
            "It could. If the ring grows when it’s dry outside, ring a plumber. If it grows after rain, ring us.",
        },
        {
          question: "Can I just paint over it?",
          answer:
            "Painting over it won’t help. We’ve all tried. Fix the leak, let it dry for two weeks, then use a primer that blocks stains.",
        },
        {
          question: "What if it turns out to be more?",
          answer:
            "We stop, show you a photo and give you a new number. Nothing goes on without your yes.",
        },
        {
          question: "Will the insurance pay?",
          answer: (
            <>
              Sometimes for a storm, hardly ever for age. You get photos and a
              page about what we found, and they decide. Here’s{" "}
              <a href="/sample-report.pdf">one of those pages</a>.
            </>
          ),
        },
      ]}
    />
  );
}
