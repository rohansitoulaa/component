/** Whether somebody will read it. */
export type RequestAnswer = { sent: boolean };

/**
 * Posts a form to REQUEST_URL, the address of any service that turns a form
 * into an email, or to the address in another setting. Without one it fails in
 * production, so the visitor sees the number to ring. Thanking them and losing
 * the message would be worse.
 *
 * This file has no "use server" on purpose: only what has checked a form may
 * call it, never a browser.
 */
export async function postForm(
  fields: Record<string, string | File | undefined>,
  setting: "REQUEST_URL" | "NEWSLETTER_URL" = "REQUEST_URL",
): Promise<RequestAnswer> {
  const url = process.env[setting];
  if (!url) {
    if (process.env.NODE_ENV === "production") {
      console.error(`A request wasn't sent, because ${setting} isn't set.`);
      return { sent: false };
    }
    const shown = Object.entries(fields).map(([key, value]) => [
      key,
      value instanceof File ? `${value.name}, ${value.size} bytes` : value,
    ]);
    console.info("A request, not sent anywhere:", Object.fromEntries(shown));
    return { sent: true };
  }

  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value) body.set(key, value);
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      body,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { sent: true };
    console.error(`A request wasn't sent: ${setting} says ${response.status}`);
  } catch {
    console.error(`A request wasn't sent: ${setting} doesn't answer`);
  }
  return { sent: false };
}
