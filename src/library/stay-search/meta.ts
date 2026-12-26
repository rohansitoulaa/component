import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Stay Search",
  description:
    "Nights, people and dogs in one row. On a phone it folds into one line after a search, so the first result is on the screen.",
  category: "Sections",
  subCategory: "Booking",
  tags: [
    "stay search",
    "holiday homes",
    "arrive and leave",
    "guests",
    "adults and children",
    "availability",
    "search form",
    "travel",
  ],
  whenToUse: [
    "Over a list of holiday homes, cabins or rooms.",
    "Where children and dogs change what fits or what it costs.",
  ],
  whenNotToUse: [
    "On a photo, with one number of guests. Use the bar in Hero Photo.",
    "To book one room. Use Contact Booking.",
  ],
  notes: [
    "It is a plain form: `action` opens with arrive, leave, adults, children and dogs in the address. It works without scripts.",
    "People can search without nights. One day alone is asked about.",
    "Set `minDate` to today at the houses. Nights before it are taken out of the fields with a sentence, and people and dogs stay.",
    "Anything else for the address goes in as hidden inputs between the tags.",
    "Anybody can write an address, so check everything on the server too.",
  ],
  version: "1.0.2",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    filled: { type: "switch", label: "After a search", default: true },
    folded: { type: "switch", label: "Folded on a phone", default: false },
    dogs: { type: "switch", label: "Dogs", default: true },
  },
});
