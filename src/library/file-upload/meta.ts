import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "File Upload",
  description:
    "Drop files or browse for them. Each one gets its own progress bar, its own error and a remove button.",
  category: "Inputs",
  tags: [
    "file",
    "upload",
    "drag and drop",
    "dropzone",
    "attachment",
    "attach",
    "document",
    "photo",
    "image",
    "browse",
    "progress",
    "form",
  ],
  whenToUse: [
    "Adding documents or photos to a form.",
    "Several files at once, where one may fail and the rest should carry on.",
  ],
  whenNotToUse: [
    "A profile picture that needs cropping.",
    "Sending files out. Use Download Button.",
  ],
  notes: [
    "Without upload, it's a file input: the files are sent with the form under name.",
    "With upload, each file is sent as soon as it's added, and the form gets what upload returned, such as an id. The browser holds the form back until every upload is done, and a failed one has to be retried or removed.",
    "onFilesChange gives each file with its status. Check it yourself in a form with noValidate, where the browser holds nothing back.",
    "It doesn't send anything by itself, and fetch can't report upload progress. Use XMLHttpRequest or your storage provider's library for that.",
    "accept and maxSize are checked in the browser only. Check them again on the server.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    multiple: { type: "switch", label: "Several files", default: true },
  },
});
