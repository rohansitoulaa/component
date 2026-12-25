import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Player Card",
  description:
    "A track or episode in its sleeve. Press play and the record slides out and turns.",
  category: "Cards",
  tags: [
    "player",
    "music",
    "audio",
    "podcast",
    "episode",
    "track",
    "song",
    "album",
    "vinyl",
    "record",
    "now playing",
    "play",
    "pause",
  ],
  whenToUse: ["One song, episode or sample that people can play on the page."],
  whenNotToUse: ["A long playlist. Use a list with one player below it."],
  notes: [
    "The card has no sound of its own. Keep an audio element in the parent and pass playing, position and duration.",
    "onSeek is called when the finger lets go of the bar, and at once for the arrow keys.",
    "Pausing leaves the record where it was. It stays still for people who ask for less motion.",
    "Without a duration, such as for live radio, the bar and the side buttons are left out.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    skip: {
      type: "slider",
      label: "Skip seconds",
      min: 0,
      max: 60,
      step: 5,
      default: 15,
    },
    turnTime: {
      type: "slider",
      label: "Seconds per turn",
      min: 2,
      max: 12,
      step: 1,
      default: 6,
    },
    loading: { type: "switch", label: "Loading", default: false },
  },
});
