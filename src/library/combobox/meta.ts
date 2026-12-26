import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Combobox",
  description:
    "Finds an option in a long list as people type. It takes one or several, can ask a server, and can add what is missing.",
  category: "Inputs",
  tags: [
    "combobox",
    "autocomplete",
    "typeahead",
    "searchable select",
    "multi select",
    "long list",
    "async",
    "suggestions",
    "find a customer",
    "form",
  ],
  whenToUse: [
    "More than about twenty choices, such as customers, towns or products.",
    "Choices that live on a server, or that people may add to.",
  ],
  whenNotToUse: [
    "A short list. Use Select, or Radio Group when there is room.",
    "Free words without a list. Use Tag Input.",
    "Searching the pages of a site. Use Search Field.",
  ],
  notes: [
    "Accents and capitals don't matter, and words can come in any order.",
    "It draws sixty rows and adds more as people scroll, so 2,000 options stay quick.",
    "`loadOptions` gets a signal for `fetch`. An answer to an older search is thrown away.",
    "With a name set it works in a form, required and reset included. Several choices are sent under the same name.",
    "Without scripts it is a plain select, or a text field when the options come from a server or can be added.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    multiple: { type: "switch", label: "Several choices", default: false },
    allowNew: { type: "switch", label: "Add new ones", default: false },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
  },
});
