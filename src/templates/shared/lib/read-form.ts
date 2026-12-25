/** A photo of 25 MB, and the words around it. */
const maxFormSize = 26_000_000;

/**
 * Reads a posted form, but not more of it than a photo needs. What says it is
 * larger isn't read at all, and what doesn't say its size is read only as far.
 */
export async function readForm(request: Request): Promise<FormData> {
  const tooLarge = () => new Error("The form is too large");
  if (Number(request.headers.get("content-length")) > maxFormSize) {
    throw tooLarge();
  }
  let size = 0;
  const counted = request.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(part, controller) {
        size += part.byteLength;
        if (size > maxFormSize) controller.error(tooLarge());
        else controller.enqueue(part);
      },
    }),
  );
  const type = request.headers.get("content-type") ?? "";
  return new Response(counted, {
    headers: { "Content-Type": type },
  }).formData();
}
