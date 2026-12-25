import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Text Field",
  description:
    "One line of text with a label, a hint and icons. A new error shakes it once and says what's wrong.",
  category: "Inputs",
  tags: [
    "text field",
    "text box",
    "textbox",
    "form",
    "email",
    "name",
    "phone",
    "floating label",
    "validation",
    "error message",
    "icon",
  ],
  whenToUse: [
    "Short answers such as a name, an email address or a phone number.",
    "A field that has to explain what went wrong.",
  ],
  whenNotToUse: [
    "More than one line. Use Text Area.",
    "Passwords, searches, amounts and codes. Each has its own field.",
  ],
  notes: [
    "Set error to show it and leave it out to clear it. The field doesn't validate by itself.",
    "With required alone, the browser shows its own message. Add noValidate to the form to use error instead.",
    "Set type and autoComplete, so phones show the right keyboard and browsers can fill it in.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    labelPosition: {
      type: "select",
      label: "Label",
      values: ["above", "floating"],
      default: "above",
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
  },
});
