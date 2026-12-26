import { readForm } from "@/templates/shared/lib/read-form";
import type { AskAnswer } from "../../../lib/ask-answer";
import { sendQuestion } from "../../../lib/send-question";

/** Takes the form where scripts are off, and leads to the answer. */
export async function POST(request: Request) {
  const { sent, why }: AskAnswer = await readForm(request)
    .then(sendQuestion)
    .catch(() => ({ sent: false }));
  const answer = sent ? "sent" : why ? `not-sent-${why}` : "not-sent";
  return new Response(null, {
    status: 303,
    headers: { Location: `/ask/${answer}` },
  });
}
