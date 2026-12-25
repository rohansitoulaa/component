import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Volume Button",
  description:
    "A speaker that mutes on click and brings up its level on hover. Its waves follow the level.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "volume",
    "mute",
    "unmute",
    "sound",
    "speaker",
    "audio",
    "player",
    "video",
    "podcast",
    "music",
  ],
  whenToUse: ["The controls of an audio or video player."],
  whenNotToUse: ["A volume setting on a settings page. Show a slider there."],
  notes: [
    "The slider opens above the button, or below when there is no room. It sits over everything, so a container can't cut it off.",
    "On touch the first tap opens the slider and the next one mutes.",
    "Pulling the slider to zero counts as muted. Unmuting brings back the last level you could hear.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
