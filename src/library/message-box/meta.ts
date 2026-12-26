import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Message Box",
  description:
    "Where a text to a customer is written. A note for the team has its own field, and what the assistant suggests says so until a person sends it.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "composer",
    "chat input",
    "reply box",
    "attachments",
    "ai draft",
    "suggested reply",
    "internal note",
  ],
  whenToUse: [
    "Under a Message Thread, in an app where a business answers its customers.",
  ],
  whenNotToUse: [
    "Remarks on a record. Use History.",
    "A long text in a form. Use Text Area.",
    "Text with bold words and headings.",
  ],
  notes: [
    "Put it into a Message Thread as its child. The thread leaves room for the bar at the bottom of a phone.",
    "Set interactiveWidget to resizes-content in the viewport of the page. Then a phone’s keyboard makes the thread shorter and doesn’t cover the box.",
    "What goes out is exactly what stood in the field at the press, and nothing gets into the field unless somebody puts it there. Refused words, words without an answer and words that made room for a suggestion wait beside it. Two texts are never joined.",
    "conversationId keeps the customers apart, also without a key. Every message carries it, so your server can check who it is for.",
    "Store what onKeep gives you and hand it back as defaultKept. It holds the words, whether the assistant wrote them and the id for another try. A file that is still uploading isn’t in it.",
    "A text only goes to onSend and a note only to onNote. Give the two their own addresses on the server too.",
    "onSend is done when your app has the message and shows it in the thread. If the text service then fails, the thread says so.",
    "Give back a problem only if it certainly didn’t go out. If no answer came, let the promise fail: the box says that nobody knows, and asks onCheck.",
    "onUnsettled gets what goes wrong after somebody has opened another customer. Put it into the thread with its id. Its state is a state of Message Thread.",
    "The same words sent again have the same id. Let the server send each id once.",
    "A suggestion stands in the field when a conversation opens with nothing in it. One that comes later is offered.",
    "Offline, onSend is called all the same. Put the message into the thread as waiting, and ask before you send one that is older than ten minutes.",
    "With a draftId the assistant is the writer in the thread, and whoever pressed the button is sentBy.",
    "Check the size and kind of every file again on the server.",
    "The people and places are made up.",
  ],
  version: "2.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    draft: {
      type: "switch",
      label: "The assistant suggests",
      default: true,
    },
    offline: { type: "switch", label: "Offline", default: false },
    answer: {
      type: "select",
      label: "The server",
      values: ["takes it", "refuses it", "doesn't answer"],
      default: "takes it",
    },
    sendWith: {
      type: "select",
      label: "Sends with",
      values: ["ctrl-enter", "enter"],
      default: "ctrl-enter",
    },
  },
});
