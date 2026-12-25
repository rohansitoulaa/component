import { sendRequest } from "../../../lib/send-request";

/** Takes the form where scripts are off, and leads to the answer. */
export async function POST(request: Request) {
  const { sent } = await request
    .formData()
    .then(sendRequest)
    .catch(() => ({ sent: false }));
  return new Response(null, {
    status: 303,
    headers: { Location: sent ? "/contact/sent" : "/contact/not-sent" },
  });
}
