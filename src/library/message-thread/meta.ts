import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Message Thread",
  description:
    "One conversation with one customer. Every message says whether a person or a machine wrote it, and what never arrived stays marked until somebody deals with it.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "chat",
    "conversation",
    "message thread",
    "messages",
    "sms",
    "text messages",
    "support inbox",
    "chat bubbles",
    "internal note",
    "ai messages",
    "delivery status",
  ],
  whenToUse: [
    "The page of one customer in an app where a business answers texts, with or without an assistant that writes some of them.",
  ],
  whenNotToUse: [
    "What a team did on one record. Use History.",
    "A list of conversations. Use Inbox List.",
    "A chat with an AI model that writes while you wait.",
  ],
  notes: [
    "Give it a height, or put it in something that has one. It fills that, and the messages scroll inside. Without one it is at most as tall as the screen.",
    "Give it a key for each customer, so that nothing of one conversation is left in the next.",
    "state is what your server knows, never what a click hoped for. A timeout is “unknown” and not “failed”, because sending again could text the customer twice.",
    "A new try has the id of the first one. Let the server keep it and send nothing twice. Put the new state into entries before the promise is done.",
    "Let onRetry fail only if no answer came. If you know that it failed, put that into entries.",
    "An entry keeps its object until something in it changes. Then 2,000 messages stay quick. Load 50 at a time with onOlder.",
    "What the assistant wrote and a person sent stays outlined and says both, with sentBy.",
    "The days and times are words, as you want them read. Work them out on the server in one time zone.",
    "The people and places are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    story: {
      type: "select",
      label: "Story",
      values: ["as told", "only the assistant", "one word", "a long one"],
      default: "as told",
    },
    state: {
      type: "select",
      label: "The last one is",
      values: [
        "failed",
        "waiting",
        "sending",
        "sent",
        "delivered",
        "returned",
        "unknown",
      ],
      default: "failed",
    },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
