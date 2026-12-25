import type { DemoProps } from "@/registry/define";
import { Accordion } from "./accordion";
import type meta from "./meta";

export default function Demo({ multiple, ...props }: DemoProps<typeof meta>) {
  return (
    <Accordion
      {...props}
      key={String(multiple)}
      multiple={multiple}
      className="max-w-lg"
      defaultOpen={["dog"]}
      items={[
        {
          value: "dog",
          title: "Can the dog come on the ferry?",
          content:
            "Yes, on a lead, on the open deck. There is a water bowl by the stairs on the left.",
        },
        {
          value: "late",
          title: "What if I miss the last boat?",
          content:
            "The harbour office stays open until eleven and has two rooms above it. Ring the bell with the anchor on it.",
        },
        {
          value: "bike",
          title: "Do I pay for my bike?",
          content:
            "Not before nine in the morning. After that it is three euros, trailers included.",
        },
        {
          value: "sick",
          title: "Which seat rocks the least?",
          content:
            "Low down and in the middle, facing forward. The crew sit there too.",
        },
      ]}
    />
  );
}
