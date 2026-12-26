import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Call Player",
  description:
    "A recorded phone call with everything that was said. The bar shows who spoke when, and a press on any line plays it from there.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "call recording",
    "transcript",
    "audio player",
    "voicemail",
    "phone call",
    "playback speed",
    "ai receptionist",
    "conversation",
  ],
  whenToUse: [
    "The page of one call, when somebody wants to know what was said and hear it for themselves.",
  ],
  whenNotToUse: [
    "Music or a podcast. Use Player Card.",
    "A list of calls. Use Table or Inbox List.",
    "Video.",
  ],
  notes: [
    "The demo hums. It makes a quiet tone for each speaker in the browser, at the right times, because the call is made up.",
    "Nothing of the sound is loaded before Play. The server has to answer range requests, or a jump ahead starts from the beginning.",
    "Without src there is no player, and the words stay. Say why with noSoundText: nobody recorded it, it is still going on, or this person may not listen.",
    "While the transcript is being written, pass what there is and set loading. New lines don’t move the ones above.",
    "Without the end of each line, a line lasts until the next one, and silence looks like talking.",
    "Keep the ids of the lines, and give the player a key for each call.",
    "It sticks to the top of whatever scrolls. Under a header that stays, let the lines scroll in a box of their own.",
    "From 20 lines on there is a search.",
    "Check on the server who may hear a call, and give src an address that expires. onError says when it has: pass a new one, and the call goes on where it was.",
    "Pass duration if you know it. A recording that doesn’t say its own length can otherwise only be moved as far as it has loaded.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    sound: {
      type: "select",
      label: "The recording",
      values: ["there", "not recorded", "not for you", "doesn't load"],
      default: "there",
    },
    words: {
      type: "select",
      label: "The transcript",
      values: ["there", "being written", "none"],
      default: "there",
    },
    length: {
      type: "select",
      label: "The call",
      values: ["as told", "an hour"],
      default: "as told",
    },
  },
});
