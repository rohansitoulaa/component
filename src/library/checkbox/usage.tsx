import { Checkbox } from "./checkbox";

export function TermsField({ error }: { error?: string }) {
  return (
    <Checkbox
      name="terms"
      required
      label={
        <>
          I accept the <a href="/terms">terms</a>
        </>
      }
      error={error}
    />
  );
}
