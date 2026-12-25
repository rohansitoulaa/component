import { FileUpload } from "./file-upload";

export function ReceiptsField() {
  return (
    <FileUpload
      name="receipts"
      label="Receipts"
      hint="PDF or photo, up to 5 MB"
      accept="image/*,.pdf"
      maxSize={5_000_000}
      maxFiles={4}
    />
  );
}
