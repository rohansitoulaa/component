import { TagInput } from "./tag-input";

export function AllergyField() {
  return (
    <TagInput
      name="avoid"
      label="Ingredients to avoid"
      placeholder="Peanuts, shellfish"
      maxTags={10}
    />
  );
}
