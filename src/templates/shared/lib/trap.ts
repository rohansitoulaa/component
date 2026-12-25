/**
 * The name of a field that nobody sees, for the bots that fill in every field.
 * It says nothing that a browser or a password manager would look for: they
 * fill in names, addresses and websites, whatever `autocomplete` says.
 */
export const trapField = "subject";

/**
 * Then send nothing, and never say that it was sent. It can still be a person
 * whose browser filled it in, and they need the number to ring.
 */
export function isTrapped(form: FormData) {
  return !!form.get(trapField);
}
