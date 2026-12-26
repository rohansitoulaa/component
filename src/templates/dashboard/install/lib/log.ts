/**
 * One line for the log, which whatever collects it can read. It says what
 * failed, the kind of error and which row it was, never what was sent and never
 * the message: both can hold a name or an address.
 */
export function logFailure(event: string, error?: unknown, row?: string) {
  console.error(
    JSON.stringify({
      level: "error",
      event,
      ...(error instanceof Error && { error: error.name }),
      ...(row && { row }),
    }),
  );
}
