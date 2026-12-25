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
    "By keyboard, the slider opens with focus. After Escape, the up or down arrow on the button brings it back.",
    "Pulling the slider to zero counts as muted. Unmuting brings back the level from before the slider was moved.",
  ],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    length: {
      type: "slider",
      label: "Slider length",
      min: 64,
      max: 200,
      step: 8,
      default: 104,
      unit: "px",
    },
    step: {
      type: "slider",
      label: "Step",
      min: 1,
      max: 25,
      step: 1,
      default: 5,
      unit: "%",
    },
  },
});
