import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Send Button",
  description:
    "One round button for a message box. A microphone while it is empty, a plane once there is text, a stop square while recording.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "send",
    "chat",
    "message",
    "voice message",
    "record",
    "microphone",
    "stop",
    "composer",
    "reply",
  ],
  whenToUse: ["The end of a chat or comment box that also takes voice."],
  whenNotToUse: [
    "Sending a long form. Use Button with words on it.",
    "Text only. Keep the state on send and disable it while the box is empty.",
  ],
  notes: [
    "Your code keeps the state and does the recording. The button only shows it.",
    "The name changes with the state, so a screen reader always hears what a press will do.",
    "The ring while recording reaches 11 pixels past the button on each side.",
  ],
  version: "1.2.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    radius: {
      type: "slider",
      label: "Corner radius",
      min: 4,
      max: 22,
      step: 1,
      default: 22,
      unit: "px",
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
