import { Steps } from "./steps";

export function TheMorning() {
  return (
    <Steps
      title="How the morning goes"
      image={<img src="/flashing.jpg" alt="Gloved hands fastening a roof" />}
      items={[
        {
          when: "7:30",
          title: "Josie knocks.",
          text: "She wants to see the ceiling first.",
        },
        {
          when: "11:00",
          title: "We make it rain.",
          text: "One of us stands on the roof with a hose, one in the attic.",
        },
        { when: "Noon", title: "You get the bill." },
      ]}
    />
  );
}
