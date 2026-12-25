/** Whether somebody will read it. */
export type RequestAnswer = { sent: boolean };

/**
 * Where a redirect leads, for the log. Without what stands after the "?",
 * because a service can put the form's fields there.
 */
function getTarget(response: Response, url: string) {
  try {
    const { origin, pathname } = new URL(
      response.headers.get("location") ?? "",
      url,
    );
    return origin + pathname;
  } catch {
    return "an address that can't be read";
  }
}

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
      // Following a 301 or 302 drops the form, and a 307 or 308 would take it to
      // a host that nobody chose.
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    // "I have it, now look at this page", as many form services answer.
    if (response.ok || response.status === 303) return { sent: true };
    const isRedirect = response.status >= 300 && response.status < 400;
    console.error(
      isRedirect
        ? `A request wasn't sent: ${setting} says ${response.status} and points to ${getTarget(response, url)} . Put the form's final address in ${setting}`
        : `A request wasn't sent: ${setting} says ${response.status}`,
    );
  } catch {
    console.error(`A request wasn't sent: ${setting} doesn't answer`);
  }
  return { sent: false };
}
