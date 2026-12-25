import { Questions } from "./questions";

export function BeforeYouRing() {
  return (
    <Questions
      title="Before you ring"
      items={[
        {
          question: "Could it be a pipe instead?",
          answer: "If the ring grows when it’s dry outside, ring a plumber.",
        },
        {
          question: "What if it turns out to be more?",
          answer: "We stop, show you a photo and give you a new number.",
        },
      ]}
    />
  );
}
