import { sendRequest } from "../../../lib/send-request";
import { readForm } from "@/templates/shared/lib/read-form";

/** Takes the form where scripts are off, and leads to the answer. */
export async function POST(request: Request) {
  const { sent } = await readForm(request)
    .then(sendRequest)
    .catch(() => ({ sent: false }));
  return new Response(null, {
    status: 303,
    headers: { Location: sent ? "/contact/sent" : "/contact/not-sent" },
  });
}
