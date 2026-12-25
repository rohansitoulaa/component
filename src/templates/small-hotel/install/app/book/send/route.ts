import { readForm } from "@/templates/shared/lib/read-form";
import { sendRequest } from "../../../lib/send-request";

/** Takes the form where scripts are off, and leads to the answer. */
export async function POST(request: Request) {
  const { sent } = await readForm(request)
    .then(sendRequest)
    .catch(() => ({ sent: false }));
  return new Response(null, {
    status: 303,
    headers: { Location: sent ? "/book/sent" : "/book/not-sent" },
  });
}
