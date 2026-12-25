import { readForm } from "@/templates/shared/lib/read-form";
import { isTrapped } from "@/templates/shared/lib/trap";
import { postForm } from "@/templates/shared/lib/post-form";

/** Takes an address for the letter, and leads to the answer. */
export async function POST(request: Request) {
  const { sent } = await readForm(request)
    .then((form) => {
      if (isTrapped(form)) return { sent: false };
      const email = form.get("email");
      const isEmail =
        typeof email === "string" &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
      return isEmail
        ? postForm({ email: email.trim() }, "NEWSLETTER_URL")
        : { sent: false };
    })
    .catch(() => ({ sent: false }));
  return new Response(null, {
    status: 303,
    headers: { Location: sent ? "/letter/sent" : "/letter/not-sent" },
  });
}
