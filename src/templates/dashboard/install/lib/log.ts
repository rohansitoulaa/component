/**
 * One line for the log, which whatever collects it can read. It says what
 * failed and the kind of error, never what was sent and never the message:
 * both can hold a name or an address.
 */
export function logFailure(event: string, error?: unknown) {
  console.error(
    JSON.stringify({
      level: "error",
      event,
      ...(error instanceof Error && { error: error.name }),
    }),
  );
}
