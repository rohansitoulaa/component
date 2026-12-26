import { readForm } from "@/templates/shared/lib/read-form";
import type { BookAnswer } from "@/templates/shared/lib/nights";
import { sendRequest } from "../../../lib/send-request";

/** Takes the form where scripts are off, and leads to the answer. */
export async function POST(request: Request) {
  const { sent, why }: BookAnswer = await readForm(request)
    .then(sendRequest)
    .catch(() => ({ sent: false }));
  const answer = sent ? "sent" : why ? `not-sent-${why}` : "not-sent";
  return new Response(null, {
    status: 303,
    headers: { Location: `/book/${answer}` },
  });
}
